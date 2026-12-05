import { createHmac, timingSafeEqual } from "node:crypto";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { sql } from "drizzle-orm";
import { z } from "zod";
import type { Database } from "./db";

export const settings = z.object({
	DATABASE_URL: z.string().min(1),
	BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }).transform((value) => new URL(value).origin),
	BETTER_AUTH_SECRET: z.string().min(32),
	MANAGER_EMAIL: z.email().transform((email) => email.toLowerCase()),
});

const minPasswordLength = 12;
const maxPasswordLength = 128;
export const managerPassword = z.string().min(minPasswordLength).max(maxPasswordLength);

export function passwordFunctions(db: Database, secret: string) {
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
