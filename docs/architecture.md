# Architecture

Use this map to find the decision that governs the area you are changing. The ADRs record the design and its rationale.

| Area | Authority |
| --- | --- |
| UI and API deployment, runtime, and database hosting | [ADR 0001. Deploy the UI and API as one Cloudflare Worker](adr/0001-deploy-ui-and-api-as-one-cloudflare-worker.md) |
| Application API ownership, session checks, and account provisioning | [ADR 0002. Keep authentication in Hono](adr/0002-keep-authentication-in-hono.md) |
| Resident Balances, posting, corrections, and financial history | [ADR 0003. Preserve posted financial entries](adr/0003-preserve-posted-financial-entries.md) |

The [glossary](../GLOSSARY.md) defines business terms. Follow the [domain documentation guide](agents/domain.md) when a change introduces a term or reopens a decision.

## Application structure

The [web workspace](../apps/web/package.json) builds and deploys one Worker. The [Worker entry](../apps/web/src/server.ts) routes `/api` requests to Hono and page requests to TanStack Start. Hono checks Manager sessions for Resident pages and API calls. Browser components load and save Resident records through the same-origin API.

Hono runs Better Auth with Drizzle and the Neon HTTP driver. The operator runs [Drizzle migrations](development.md#run-locally) over a direct PostgreSQL connection. The initial Resident record stores agreed Rent and Opening Balance in integer poisha. A positive balance is owed, a negative balance is credit, and zero is settled.

The password hook computes a keyed prehash in the Worker and runs bcrypt through PostgreSQL's `pgcrypto` extension. The deliberate hash cost uses database CPU. Verify the full password flow against the hosted Worker limits before release.
