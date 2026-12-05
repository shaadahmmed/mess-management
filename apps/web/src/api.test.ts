import { describe, expect, test } from "bun:test";
import api from "./server/api";

const residentPath = "/api/residents/149c9ac0-78bf-4726-8190-da9a15772f02";

describe("Resident API", () => {
	test("requires a Manager session to list, reopen, or create a Resident", async () => {
		const requests = [
			new Request("http://localhost/api/residents"),
			new Request(`http://localhost${residentPath}`),
			new Request("http://localhost/api/residents", {
				method: "POST",
				headers: { "Content-Type": "application/json", Origin: "http://localhost" },
				body: JSON.stringify({
					name: "Amina", accommodationLabel: "Room 2", rentPoisha: 500000,
					openingBalancePoisha: -1050,
				}),
			}),
		];
		for (const request of requests) {
			const response = await api.request(request);
			expect(response.status).toBe(401);
			expect(response.headers.get("Cache-Control")).toBe("no-store");
		}
	});

	test("requires a Manager session to edit accommodation or record a move-out", async () => {
		for (const [action, body] of [
			["accommodation", { accommodationLabel: "Room 2", rentPoisha: 500000 }],
			["move-out", {}],
		] as const) {
			const response = await api.request(`${residentPath}/${action}`, {
				method: "POST",
				headers: { "Content-Type": "application/json", Origin: "http://localhost" },
				body: JSON.stringify(body),
			});
			expect(response.status).toBe(401);
			expect(response.headers.get("Cache-Control")).toBe("no-store");
		}
	});

	test("does not expose public account provisioning", async () => {
		const response = await api.request("/api/auth/sign-up/email", { method: "POST" });
		expect(response.status).toBe(404);
	});
});
