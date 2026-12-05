# Architecture

Use this map to find the decision that governs the area you are changing. The ADRs record the design and its rationale.

| Area | Authority |
| --- | --- |
| UI and API deployment, runtime, and database hosting | [ADR 0001. Deploy the UI and API as one Cloudflare Worker](adr/0001-deploy-ui-and-api-as-one-cloudflare-worker.md) |
| Application API ownership, session checks, and account provisioning | [ADR 0002. Keep authentication in Hono](adr/0002-keep-authentication-in-hono.md) |
| Resident Balances, posting, corrections, and financial history | [ADR 0003. Preserve posted financial entries](adr/0003-preserve-posted-financial-entries.md) |

The [glossary](../GLOSSARY.md) defines business terms. Follow the [domain documentation guide](agents/domain.md) when a change introduces a term or reopens a decision.

## Open implementation decisions

- Application package and module layout, including how the shared Worker routes requests to the UI and API.
- Neon database driver and adapter, Better Auth version, and schema migration tooling.
