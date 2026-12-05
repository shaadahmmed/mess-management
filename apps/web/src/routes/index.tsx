import { createFileRoute } from "@tanstack/solid-router";
import { Show, createSignal, type JSX } from "solid-js";
import { postJson } from "../browser-api";
import { Alert, Brand, Button } from "../ui";

export const Route = createFileRoute("/")({ component: SignIn });

function SignIn() {
	const [busy, setBusy] = createSignal(false);
	const [error, setError] = createSignal("");

	const signIn: JSX.EventHandler<HTMLFormElement, SubmitEvent> = async (event) => {
		event.preventDefault();
		if (busy()) return;
		const fields = new FormData(event.currentTarget);
		setError("");
		setBusy(true);
		try {
			const response = await postJson("/api/auth/sign-in/email", {
				email: String(fields.get("email")).trim(),
				password: fields.get("password"),
			});
			if (response.ok) {
				window.location.replace("/residents");
				return;
			}
			if (response.status === 429) setError("Too many attempts. Try again in a minute.");
			else if (response.status < 500) setError("Check your email and password.");
			else setError("Sign-in is unavailable. Try again.");
		} catch {
			setError("Sign-in is unavailable. Try again.");
		}
		setBusy(false);
	};

	return (
		<main class="sign-in">
			<div class="sign-in-content">
				<Brand />
				<section class="sign-in-form" aria-labelledby="sign-in-title">
					<p class="kicker">Manager workspace</p>
					<h1 id="sign-in-title">Sign in</h1>
					<p class="muted">Use your Manager account to open the Resident roster.</p>
					<form class="form" method="post" onSubmit={signIn}>
						<label>Email<input name="email" type="email" autocomplete="username" required /></label>
						<label>Password<input name="password" type="password" autocomplete="current-password" required /></label>
						<Show when={error()}>{(message) => <Alert>{message()}</Alert>}</Show>
						<Button disabled={busy()} type="submit">
							{busy() ? "Signing in…" : "Sign in"}<span aria-hidden="true">→</span>
						</Button>
					</form>
				</section>
			</div>
			<div class="sign-in-art" aria-hidden="true">
				<div class="floor-plan">
					<span class="room room-one" />
					<span class="room room-two" />
					<span class="room room-three" />
				</div>
			</div>
		</main>
	);
}
