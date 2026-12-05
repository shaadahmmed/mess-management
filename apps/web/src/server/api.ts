import { and, desc, eq, getTableColumns, isNull, sql } from "drizzle-orm";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { createMiddleware } from "hono/factory";
import { z } from "zod";
import { maxAmountPoisha, type NewResident } from "../residents";
import { createAuth, settings } from "./auth";
import { connectDatabase, type Database } from "./db";
import { resident } from "./schema";

export type Bindings = Cloudflare.Env;

function authServices(env: Bindings) {
	const config = settings.parse(env);
	const db = connectDatabase(config.DATABASE_URL);
	return { config, db, auth: createAuth(db, config) };
}

export async function managerServices(request: Request, env: Bindings) {
	if (!request.headers.has("Cookie")) return;
	const services = authServices(env);
	const session = await services.auth.api.getSession({ headers: request.headers });
	if (session?.user.email === services.config.MANAGER_EMAIL) return services;
}

const newResident = z.object({
	name: z.string().trim().min(1).max(100),
	accommodationLabel: z.string().trim().min(1).max(100),
	rentPoisha: z.int().min(0).max(maxAmountPoisha),
	openingBalancePoisha: z.int().min(-maxAmountPoisha).max(maxAmountPoisha),
}) satisfies z.ZodType<NewResident>;
const accommodation = newResident.pick({ accommodationLabel: true, rentPoisha: true });
const residentId = z.uuid();
const requireResidentId = createMiddleware<{ Variables: { residentId: string } }>(async (c, next) => {
	const id = residentId.safeParse(c.req.param("id"));
	if (!id.success) return c.json({ message: "Resident not found." }, 404);
	c.set("residentId", id.data);
	await next();
});

const { createdAt, ...residentRecord } = getTableColumns(resident);
const api = new Hono<{ Bindings: Bindings; Variables: { db: Database } }>().basePath("/api");

api.use("*", async (c, next) => {
	c.header("Cache-Control", "no-store");
	await next();
});
api.use("*", bodyLimit({
	maxSize: 16 * 1024,
	onError: (c) => c.json({ message: "The request is too large." }, 413),
}));

api.post("/auth/sign-in/email", async (c) => {
	const client = c.req.header("CF-Connecting-IP") ?? "local";
	if (!(await c.env.SIGN_IN_LIMIT.limit({ key: client })).success) {
		return c.json({ message: "Too many attempts. Try again in a minute." }, 429);
	}
	return authServices(c.env).auth.handler(c.req.raw);
});

api.post("/auth/sign-out", (c) => authServices(c.env).auth.handler(c.req.raw));

api.use("/residents/*", async (c, next) => {
	const services = await managerServices(c.req.raw, c.env);
	if (!services) {
		return c.json({ message: "Sign in as the Manager." }, 401);
	}
	if (c.req.method === "POST" && c.req.header("Origin") !== services.config.BETTER_AUTH_URL) {
		return c.json({ message: "Invalid request origin." }, 403);
	}
	c.set("db", services.db);
	await next();
});

api.get("/residents", async (c) => {
	const residents = await c.var.db.select(residentRecord).from(resident)
		.orderBy(desc(createdAt), resident.id);
	return c.json(residents);
});

api.get("/residents/:id", requireResidentId, async (c) => {
	const [record] = await c.var.db.select(residentRecord).from(resident).where(eq(resident.id, c.var.residentId));
	return record ? c.json(record) : c.json({ message: "Resident not found." }, 404);
});

api.post("/residents", async (c) => {
	const input = newResident.safeParse(await c.req.json().catch(() => null));
	if (!input.success) return c.json({ message: "Check the Resident details and BDT amounts." }, 400);
	const [record] = await c.var.db.insert(resident).values(input.data).returning(residentRecord);
	return c.json(record, 201);
});

api.post("/residents/:id/accommodation", requireResidentId, async (c) => {
	const input = accommodation.safeParse(await c.req.json().catch(() => null));
	if (!input.success) return c.json({ message: "Check the Room or Seat label and agreed Rent." }, 400);

	const [record] = await c.var.db.update(resident).set(input.data)
		.where(and(eq(resident.id, c.var.residentId), isNull(resident.movedOutAt)))
		.returning(residentRecord);
	return record ? c.json(record) : c.json({ message: "Current Resident not found." }, 404);
});

api.post("/residents/:id/move-out", requireResidentId, async (c) => {
	const [record] = await c.var.db.update(resident)
		.set({ movedOutAt: sql`coalesce(${resident.movedOutAt}, now())` })
		.where(eq(resident.id, c.var.residentId))
		.returning(residentRecord);
	return record ? c.json(record) : c.json({ message: "Resident not found." }, 404);
});

api.all("*", (c) => c.json({ message: "Route not found." }, 404));
api.onError((error, c) => {
	console.error("Mess API request failed", { method: c.req.method, path: c.req.path, error: error.name });
	return c.json({ message: "The service is unavailable. Try again." }, 500);
});

export default api;
