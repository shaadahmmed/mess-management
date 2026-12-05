# Development

Use Bun as recorded in [ADR 0001](adr/0001-deploy-ui-and-api-as-one-cloudflare-worker.md#consequences). The [root manifest](../package.json) defines workspace membership and dependency requirements. Use the relevant workspace package’s manifest for runnable scripts.

The repository is at the planning and documentation stage. The [foundation ticket](https://github.com/shaadahmmed/mess-management/issues/2) introduces the first runnable application. Record the working local setup here when that path lands.

## Open tooling decisions

- Bun version and local environment setup, including how contributors run and seed a development database.
- Formatting, linting, and type-checking tools and scripts.

See [Architecture](architecture.md#open-implementation-decisions) for data-access and migration choices, and [Testing](testing.md) for test tooling.
