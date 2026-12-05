import { Link, Outlet, createFileRoute } from "@tanstack/solid-router";
import { Show, createSignal } from "solid-js";
import { postJson } from "../browser-api";
import { Alert, Brand, Button } from "../ui";

export const Route = createFileRoute("/residents")({ component: ResidentWorkspace });

function ResidentWorkspace() {
	const [busy, setBusy] = createSignal(false);
	const [error, setError] = createSignal(false);

	async function signOut() {
		setBusy(true);
		setError(false);
		try {
			const response = await postJson("/api/auth/sign-out", {});
			if (response.ok) {
				window.location.replace("/");
				return;
			}
		} catch {
			// The session remains active until the sign-out request succeeds.
		}
		setError(true);
		setBusy(false);
	}

	return (
		<>
			<header class="app-header">
				<div class="header-content">
					<Link to="/residents"><Brand /></Link>
					<Button class="button-secondary" type="button" disabled={busy()} onClick={signOut}>
						{busy() ? "Signing out…" : "Sign out"}
					</Button>
				</div>
			</header>
			<main class="workspace">
				<Show when={error()}><Alert>Sign-out failed. Try again.</Alert></Show>
				<Outlet />
			</main>
		</>
	);
}
