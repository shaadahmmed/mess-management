import { Link, createFileRoute } from "@tanstack/solid-router";
import { Show, createSignal, type JSX } from "solid-js";
import { postJson, readResidentResponse } from "../browser-api";
import { parseBdt, type Resident } from "../residents";
import { Alert, Button } from "../ui";

export const Route = createFileRoute("/residents/new")({
	head: () => ({ meta: [{ title: "Add Resident · Mess management" }] }),
	component: AddResident,
});

function AddResident() {
	const navigate = Route.useNavigate();
	const [busy, setBusy] = createSignal(false);
	const [error, setError] = createSignal("");

	const save: JSX.EventHandler<HTMLFormElement, SubmitEvent> = async (event) => {
		event.preventDefault();
		if (busy()) return;
		const fields = new FormData(event.currentTarget);
		const rentPoisha = parseBdt(String(fields.get("rent")));
		const balance = parseBdt(String(fields.get("balance")));
		if (rentPoisha === null || balance === null) {
			setError("Enter BDT amounts up to 21,474,836.47 with at most two decimal places.");
			return;
		}
		setError("");
		setBusy(true);
		try {
			const response = await postJson("/api/residents", {
				name: fields.get("name"),
				accommodationLabel: fields.get("accommodation"),
				rentPoisha,
				openingBalancePoisha: fields.get("direction") === "credit" ? -balance : balance,
			});
			const record = await readResidentResponse<Resident>(response);
			await navigate({ to: "/residents/$residentId", params: { residentId: record.id }, replace: true });
		} catch (failure) {
			setError(failure instanceof Error ? failure.message : "Could not save the Resident.");
		} finally {
			setBusy(false);
		}
	};

	return (
		<div class="detail-width">
			<Link class="back-link" to="/residents"><span aria-hidden="true">←</span> Residents</Link>
			<header class="page-heading"><h1>Add Resident</h1></header>
			<form class="surface form editor" method="post" onSubmit={save}>
				<fieldset>
					<legend>Accommodation</legend>
					<label>Resident name<input name="name" required maxLength={100} /></label>
					<label>Room or Seat label<input name="accommodation" placeholder="e.g. Room 2 or Seat 2B" required maxLength={100} /></label>
					<label>Agreed Rent (BDT)<input name="rent" inputmode="decimal" placeholder="0.00" required /></label>
				</fieldset>
				<fieldset>
					<legend>Opening Balance</legend>
					<p id="opening-hint" class="muted">Enter 0.00 if the Resident starts settled.</p>
					<div class="field-pair">
						<label>Direction
							<select name="direction">
								<option value="owed">Amount owed</option>
								<option value="credit">Opening credit</option>
							</select>
						</label>
						<label>Amount (BDT)<input name="balance" inputmode="decimal" value="0.00" aria-describedby="opening-hint" required /></label>
					</div>
				</fieldset>
				<Show when={error()}>{(message) => <Alert>{message()}</Alert>}</Show>
				<div class="form-actions">
					<Link class="button button-secondary" to="/residents">Cancel</Link>
					<Button type="submit" disabled={busy()}>{busy() ? "Saving…" : "Save Resident"}</Button>
				</div>
			</form>
		</div>
	);
}
