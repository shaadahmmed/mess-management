import { Link, createFileRoute } from "@tanstack/solid-router";
import { Show, createResource, createSignal, onMount, type JSX } from "solid-js";
import { postJson, readResidentResponse } from "../browser-api";
import { formatBdt, parseBdt, type Resident } from "../residents";
import { Alert, Button, OpeningBalance } from "../ui";

export const Route = createFileRoute("/residents/$residentId")({
	head: () => ({ meta: [{ title: "Resident · Mess management" }] }),
	component: ResidentDetail,
});

function ResidentDetail() {
	const params = Route.useParams();

	return (
		<div class="detail-width">
			<Link class="back-link" to="/residents"><span aria-hidden="true">←</span> Residents</Link>
			<Show when={params().residentId} keyed>{(id) => <ResidentAccount id={id} />}</Show>
		</div>
	);
}

function ResidentAccount(props: { id: string }) {
	const path = `/api/residents/${encodeURIComponent(props.id)}`;
	const [ready, setReady] = createSignal(false);
	onMount(() => setReady(true));
	const [resident, { mutate, refetch }] = createResource(
		ready, async () => readResidentResponse<Resident>(await fetch(path)),
	);
	const [action, setAction] = createSignal<"accommodation" | "move-out">();
	const [busy, setBusy] = createSignal(false);
	const [error, setError] = createSignal("");
	let dialog!: HTMLDialogElement;
	let heading!: HTMLHeadingElement;

	function open(nextAction: "accommodation" | "move-out") {
		setAction(nextAction);
		setError("");
		dialog.showModal();
	}

	function close() {
		dialog.close();
		setAction(undefined);
	}

	const save: JSX.EventHandler<HTMLFormElement, SubmitEvent> = async (event) => {
		event.preventDefault();
		const operation = action();
		if (!operation || busy()) return;
		let data = {};
		if (operation === "accommodation") {
			const fields = new FormData(event.currentTarget);
			const rentPoisha = parseBdt(String(fields.get("rent")));
			if (rentPoisha === null) {
				setError("Enter Rent in BDT up to 21,474,836.47 with at most two decimal places.");
				return;
			}
			data = { accommodationLabel: fields.get("accommodation"), rentPoisha };
		}
		setError("");
		setBusy(true);
		try {
			const updated = await readResidentResponse<Resident>(await postJson(`${path}/${operation}`, data));
			close();
			mutate(updated);
			if (updated.movedOutAt) heading.focus();
		} catch (failure) {
			setError(failure instanceof Error ? failure.message : "Could not save the change.");
		} finally {
			setBusy(false);
		}
	};

	return (
		<Show when={!resident.error} fallback={
			<div class="empty-state">
				<Alert>{resident.error?.message ?? "Could not load the Resident."}</Alert>
				<Button class="button-secondary" onClick={() => refetch()}>Try again</Button>
			</div>
		}>
			<Show when={resident()} fallback={<p class="empty-state muted" role="status">Loading Resident…</p>}>
				{(record) => <>
					<header class="page-heading">
						<div>
							<h1 ref={heading} tabindex="-1" aria-describedby={record().movedOutAt ? "resident-status" : undefined}>
								{record().name}
							</h1>
							<p class="muted">{record().accommodationLabel}</p>
							<Show when={record().movedOutAt}><p class="muted" id="resident-status">Former Resident</p></Show>
						</div>
					</header>
					<dl class="surface resident-summary">
						<div><dt>Agreed Rent</dt><dd class="amount">{formatBdt(record().rentPoisha)}</dd></div>
						<div><dt>Opening Balance</dt><dd><OpeningBalance poisha={record().openingBalancePoisha} /></dd></div>
					</dl>
					<Show when={!record().movedOutAt}>
						<div class="resident-actions">
							<Button type="button" onClick={() => open("accommodation")}>Edit accommodation</Button>
							<Button type="button" class="button-secondary" onClick={() => open("move-out")}>Record move-out</Button>
						</div>
						<dialog ref={dialog} class="resident-dialog surface editor" aria-labelledby="resident-dialog-title"
							onCancel={(event) => {
								event.preventDefault();
								if (!busy()) close();
							}}>
							<form class="form" method="post" onSubmit={save}>
								<h2 id="resident-dialog-title">{action() === "accommodation" ? "Edit accommodation" : "Record move-out"}</h2>
								<Show when={action() === "accommodation"} fallback={
									<p class="muted">Move {record().name} to Former Residents. Their account will remain available.</p>
								}>
									<fieldset disabled={busy()}>
										<label>Room or Seat label<input name="accommodation" value={record().accommodationLabel} required maxLength={100} /></label>
										<label>Agreed Rent (BDT)<input name="rent" inputmode="decimal" value={(record().rentPoisha / 100).toFixed(2)} required /></label>
									</fieldset>
								</Show>
								<Show when={error()}>{(message) => <Alert>{message()}</Alert>}</Show>
								<div class="form-actions">
									<Button type="button" class="button-secondary" disabled={busy()} onClick={close}>Cancel</Button>
									<Button type="submit" disabled={busy()}>
										{busy() ? "Saving…" : action() === "accommodation" ? "Save changes" : "Confirm move-out"}
									</Button>
								</div>
							</form>
						</dialog>
					</Show>
				</>}
			</Show>
		</Show>
	);
}
