import { createHmac, timingSafeEqual } from "node:crypto";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth/minimal";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { connectDatabase, type Database } from "./db";

export const settings = z.object({
	DATABASE_URL: z.string().min(1),
	BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }).transform((value) => new URL(value).origin),
	BETTER_AUTH_SECRET: z.string().min(32),
	MANAGER_EMAIL: z.email().transform((email) => email.toLowerCase()),
});

const minPasswordLength = 12;
const maxPasswordLength = 128;
export const managerPassword = z.string().min(minPasswordLength).max(maxPasswordLength);

function passwordFunctions(db: Database, secret: string) {
	// Keyed prehash keeps the password out of Postgres and fits bcrypt's 72-byte limit.
	const pepper = createHmac("sha384", secret).update("mess-management password hashing").digest();
	const prehash = (password: string) => createHmac("sha384", pepper).update(password).digest("base64");

	// Run bcrypt on Postgres so its cost does not consume the Worker's CPU budget.
	return {
		async hash(password: string) {
			const result = await db.execute<{ hash: string }>(sql`
				select crypt(${prehash(password)}, gen_salt('bf', 12)) as hash
			`);
			const hash = result.rows[0]?.hash;
			if (!hash) throw new Error("Could not hash Manager password");
			return hash;
		},
		async verify({ password, hash }: { password: string; hash: string }) {
			const result = await db.execute<{ hash: string }>(sql`
				select crypt(${prehash(password)}, ${hash}) as hash
			`);
			const actual = Buffer.from(result.rows[0]?.hash ?? "");
			const expected = Buffer.from(hash);
			return actual.length === expected.length && timingSafeEqual(actual, expected);
		},
	};
}

export async function provisionManager(config: z.output<typeof settings>, password: string) {
	const db = connectDatabase(config.DATABASE_URL);
	const hash = await passwordFunctions(db, config.BETTER_AUTH_SECRET).hash(password);

	// Better Auth credentials use the user ID as accountId and "credential" as providerId.
	const { rowCount } = await db.execute(sql`
		with manager as (
			insert into "user" (id, name, email)
			values (${crypto.randomUUID()}, 'Manager', ${config.MANAGER_EMAIL})
			on conflict (email) do nothing
			returning id
		)
		insert into account (id, account_id, provider_id, user_id, password)
		select ${crypto.randomUUID()}, id, 'credential', id, ${hash} from manager
	`);
	return rowCount === 1;
}

export function createAuth(db: Database, config: z.output<typeof settings>) {
	return betterAuth({
		appName: "Mess management",
		baseURL: config.BETTER_AUTH_URL,
		secret: config.BETTER_AUTH_SECRET,
		database: drizzleAdapter(db, { provider: "pg" }),
		emailAndPassword: {
			enabled: true,
			disableSignUp: true,
			minPasswordLength,
			maxPasswordLength,
			password: passwordFunctions(db, config.BETTER_AUTH_SECRET),
		},
		advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
	});
}
