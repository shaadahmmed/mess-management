import { sql } from "drizzle-orm";
import { managerPassword, passwordFunctions, settings } from "../src/server/auth";
import { connectDatabase } from "../src/server/db";

try {
	const config = settings.parse(process.env);
	const password = managerPassword.parse((await Bun.stdin.text()).replace(/\r?\n$/, ""));
	const db = connectDatabase(config.DATABASE_URL);
	const hash = await passwordFunctions(db, config.BETTER_AUTH_SECRET).hash(password);
	const managerId = crypto.randomUUID();

	// Better Auth credentials use the user ID as accountId and "credential" as providerId.
	const { rowCount } = await db.execute(sql`
		with manager as (
			insert into "user" (id, name, email)
			values (${managerId}, 'Manager', ${config.MANAGER_EMAIL})
			on conflict (email) do nothing
			returning id
		)
		insert into account (id, account_id, provider_id, user_id, password)
		select ${crypto.randomUUID()}, id, 'credential', id, ${hash} from manager
	`);
	if (rowCount !== 1) {
		console.error("The Manager already exists.");
		process.exitCode = 1;
	} else {
		console.log("Manager provisioned.");
	}
} catch {
	console.error("Provisioning failed. Check the bindings, migrations, and password length (12–128 characters).");
	process.exitCode = 1;
}
