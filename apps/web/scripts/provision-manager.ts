import { managerPassword, provisionManager, settings } from "../src/server/auth";

try {
	const config = settings.parse(process.env);
	const password = managerPassword.parse((await Bun.stdin.text()).replace(/\r?\n$/, ""));
	if (!(await provisionManager(config, password))) {
		console.error("The Manager already exists.");
		process.exitCode = 1;
	} else {
		console.log("Manager provisioned.");
	}
} catch {
	console.error("Provisioning failed. Check the bindings, migrations, and password length (12–128 characters).");
	process.exitCode = 1;
}
