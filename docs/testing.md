# Testing

## Validate a change

- Run the checks declared by the affected package. Use the Manager UI or the owning API as the entry point for application checks.
- Use sample data for write tests. For financial changes, compare the resulting balances, totals, and history against [ADR 0003](adr/0003-preserve-posted-financial-entries.md). For protected flows, check both signed-in and signed-out access.
- For documentation changes, check local links and run `git diff --check`.

Run `bun run typecheck`, `bun run --cwd apps/web test`, and `bun run build` from the repo root. The Bun tests exercise the Hono API without a live database. Use the [local setup](development.md#run-locally) and the [target environment checklist](deployment.md#verify-the-target-environment) to verify signed-in access, persistence, and balance direction.

## Validate a release

Run the end-to-end Manager workflow on the target deployment using the Testing Decisions section of the [MVP specification](https://github.com/shaadahmmed/mess-management/issues/1). Use [Deployment](deployment.md#verify-the-target-environment) for environment checks.

## Open testing decisions

Shared database fixtures and CI checks are open.
