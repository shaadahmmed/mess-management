import start from "@tanstack/solid-start/server-entry";
import { api, authServices, hasManagerSession, type Bindings } from "./server/api";

export default {
	async fetch(request: Request, env: Bindings, context: ExecutionContext) {
		const { pathname } = new URL(request.url);
		if (pathname === "/api" || pathname.startsWith("/api/")) {
			return api.fetch(request, env, context);
		}
		if (pathname === "/residents" || pathname.startsWith("/residents/")) {
			try {
				if (!request.headers.has("Cookie") || !(await hasManagerSession(request, authServices(env)))) {
					return new Response(null, { status: 303, headers: { Location: "/", "Cache-Control": "no-store" } });
				}
			} catch {
				return new Response("Could not check the Manager session. Try again.", {
					status: 503,
					headers: { "Cache-Control": "no-store" },
				});
			}
		}
		return start.fetch(request);
	},
};
