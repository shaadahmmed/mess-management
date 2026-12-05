import { Link, createFileRoute } from "@tanstack/solid-router";
import { For, Show, createResource, createSignal, onMount } from "solid-js";
import { readResidentResponse } from "../browser-api";
import { formatBdt, type Resident } from "../residents";
import { Alert, Button, OpeningBalance } from "../ui";

export const Route = createFileRoute("/residents/")({
	head: () => ({ meta: [{ title: "Residents · Mess management" }] }),
	component: ResidentRoster,
});

function ResidentRoster() {
	const [ready, setReady] = createSignal(false);
	onMount(() => setReady(true));
	const [residents, { refetch }] = createResource(ready, async () =>
		readResidentResponse<Resident[]>(await fetch("/api/residents")),
	);

	return (
		<>
			<header class="page-heading">
				<div>
					<h1>Residents</h1>
					<p class="muted">Room and Seat allocations, agreed Rent, and Opening Balances.</p>
				</div>
				<Link class="button" to="/residents/new"><span aria-hidden="true">＋</span> Add Resident</Link>
			</header>
			<section class="surface roster" aria-label="Resident roster" aria-busy={residents.loading}>
				<Show when={!residents.error} fallback={
					<div class="empty-state">
						<Alert>Could not load the Resident roster.</Alert>
						<Button class="button-secondary" onClick={() => refetch()}>Try again</Button>
					</div>
				}>
					<Show when={residents()} fallback={<p class="empty-state muted" role="status">Loading Residents…</p>}>
						{(records) => <Show when={records().length} fallback={
							<div class="empty-state">
								<h2>No Residents yet</h2>
								<p class="muted">Add a Resident to start tracking their accommodation and Opening Balance.</p>
							</div>
						}>
							<table>
								<thead><tr><th scope="col">Resident</th><th scope="col">Agreed Rent</th><th scope="col">Opening Balance</th></tr></thead>
								<tbody><For each={records()}>{(record) =>
									<tr>
										<th scope="row">
											<Link to="/residents/$residentId" params={{ residentId: record.id }}>{record.name}</Link>
											<span class="resident-label">{record.accommodationLabel}</span>
										</th>
										<td class="amount">{formatBdt(record.rentPoisha)}</td>
										<td><OpeningBalance poisha={record.openingBalancePoisha} /></td>
									</tr>
								}</For></tbody>
							</table>
						</Show>}
					</Show>
				</Show>
			</section>
		</>
	);
}
