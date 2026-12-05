# Deployment

Use [ADR 0001](adr/0001-deploy-ui-and-api-as-one-cloudflare-worker.md) for the hosting target and budget, and [ADR 0002](adr/0002-keep-authentication-in-hono.md) for the Manager account procedure’s ownership.

## Verify the target environment

- Use the [foundation ticket](https://github.com/shaadahmmed/mess-management/issues/2) to verify the combined build, database persistence, and password sign-in on the deployed Worker within the target plan’s limits.
- Verify the remaining sign-in identifiers and account recovery against the [authentication ticket](https://github.com/shaadahmmed/mess-management/issues/4).

## Open deployment decisions

Worker and Neon resource setup, secret bindings, release commands, and exact operator instructions are open. Record those procedures here after the first deployment proves them.
