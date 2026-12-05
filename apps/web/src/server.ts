import start from "@tanstack/solid-start/server-entry";
import { Hono } from "hono";
import api, { managerServices, type Bindings } from "./server/api";

const app = new Hono<{ Bindings: Bindings }>().route("/", api);

app.use("/residents/*", async (c, next) => {
	c.header("Cache-Control", "no-store");
	try {
		if (!(await managerServices(c.req.raw, c.env))) return c.redirect("/", 303);
	} catch {
		return c.text("Could not check the Manager session. Try again.", 503);
	}
	await next();
});

app.all("*", (c) => start.fetch(c.req.raw));

export default app;
