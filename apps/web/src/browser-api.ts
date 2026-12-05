export async function readResidentResponse<T>(response: Response): Promise<T> {
	if (response.status === 401) {
		window.location.replace("/");
		throw new Error("Your Manager session has ended.");
	}
	if (!response.ok) {
		const error = await response.json().catch(() => null);
		if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
			throw new Error(error.message);
		}
		throw new Error("The request failed. Try again.");
	}
	return response.json();
}

export function postJson(path: string, data: object) {
	return fetch(path, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(data),
	});
}
