import { Link, createFileRoute } from "@tanstack/solid-router";
import { Show, createResource, createSignal, onMount } from "solid-js";
import { readResidentResponse } from "../browser-api";
import { formatBdt, type Resident } from "../residents";
import { Alert, Button, OpeningBalance } from "../ui";

export const Route = createFileRoute("/residents/$residentId")({
	head: () => ({ meta: [{ title: "Resident · Mess management" }] }),
	component: ResidentDetail,
});

function ResidentDetail() {
	const params = Route.useParams();
	const [ready, setReady] = createSignal(false);
	onMount(() => setReady(true));
	const [resident, { refetch }] = createResource(
		() => ready() && params().residentId,
		async (id) => readResidentResponse<Resident>(await fetch(`/api/residents/${encodeURIComponent(id)}`)),
	);

	return (
		<div class="detail-width">
			<Link class="back-link" to="/residents"><span aria-hidden="true">←</span> Residents</Link>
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
								<h1>{record().name}</h1>
								<p class="muted">{record().accommodationLabel}</p>
							</div>
						</header>
						<dl class="surface resident-summary">
							<div><dt>Agreed Rent</dt><dd class="amount">{formatBdt(record().rentPoisha)}</dd></div>
							<div><dt>Opening Balance</dt><dd><OpeningBalance poisha={record().openingBalancePoisha} /></dd></div>
						</dl>
					</>}
				</Show>
			</Show>
		</div>
	);
}
