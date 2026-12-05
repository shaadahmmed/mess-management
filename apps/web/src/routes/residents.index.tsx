import { Link, createFileRoute } from "@tanstack/solid-router";
import { For, Show, createMemo, createResource, createSignal, onMount } from "solid-js";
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
			<div aria-busy={residents.loading}>
				<Show when={!residents.error} fallback={
					<div class="surface empty-state">
						<Alert>Could not load the Resident roster.</Alert>
						<Button class="button-secondary" onClick={() => refetch()}>Try again</Button>
					</div>
				}>
					<Show when={residents()} fallback={<p class="surface empty-state muted" role="status">Loading Residents…</p>}>
						{(records) => <RosterSections residents={records()} />}
					</Show>
				</Show>
			</div>
		</>
	);
}

function RosterSections(props: { residents: Resident[] }) {
	const current = createMemo(() => props.residents.filter((record) => !record.movedOutAt));
	const former = createMemo(() => props.residents.filter((record) => record.movedOutAt));

	return (
		<>
			<section class="roster-section" aria-labelledby="current-residents">
				<h2 id="current-residents">Current Residents</h2>
				<Show when={current().length} fallback={<p class="surface empty-state muted">No current Residents.</p>}>
					<RosterTable residents={current()} />
				</Show>
			</section>
			<Show when={former().length}>
				<section class="roster-section" aria-labelledby="former-residents">
					<h2 id="former-residents">Former Residents</h2>
					<RosterTable residents={former()} />
				</section>
			</Show>
		</>
	);
}

function RosterTable(props: { residents: Resident[] }) {
	return (
		<div class="surface roster">
			<table>
				<thead><tr><th scope="col">Resident</th><th scope="col">Agreed Rent</th><th scope="col">Opening Balance</th></tr></thead>
				<tbody><For each={props.residents}>{(record) =>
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
		</div>
	);
}
