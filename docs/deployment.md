# Deployment

Deploy the combined app to Cloudflare Workers Free and use a Neon Free PostgreSQL database. The [hosting ADR](adr/0001-deploy-ui-and-api-as-one-cloudflare-worker.md) and [authentication ADR](adr/0002-keep-authentication-in-hono.md) record those decisions.

## First release

1. Set up a Neon project and database. Copy the direct and pooled connection URLs from Neon.
2. Log in to the intended Cloudflare account using `bun run --cwd apps/web wrangler login`. Check the account's `workers.dev` domain and set the Worker name in [wrangler.jsonc](../apps/web/wrangler.jsonc).
3. Store production values in a private file outside the repo. Use the keys in [the example](../apps/web/.dev.vars.example), the pooled URL for `DATABASE_URL`, the HTTPS Worker origin for `BETTER_AUTH_URL`, and a dedicated production secret from `openssl rand -base64 32`. The secret also protects password hashes. Keep it available for the lifetime of the provisioned credential.
4. Export the production values in the operator shell and set `MIGRATION_DATABASE_URL` to the direct URL. Run `bun run db:migrate` from the repo root. Provision the Manager using the [private command](development.md#run-locally) from the same shell. Explicitly exported bindings take precedence over local development bindings.
5. Build and deploy from the repo root. Pass the absolute path to the private secrets file for the first deploy.

   ```bash
   bun run --cwd apps/web deploy --secrets-file /absolute/path/to/worker.secrets
   ```

The Cloudflare Vite plugin builds the Worker and the client assets together. Wrangler uses the generated config from that build. From `apps/web`, `bun run wrangler deploy --dry-run` checks the generated packaging without publishing.

## Verify the target environment

Use a staging database or branch and sample accounts for this checklist. See [issue #2](https://github.com/shaadahmmed/mess-management/issues/2) for the acceptance criteria.

1. Open the Worker URL in a fresh browser session. Check a failed sign-in and a successful Manager sign-in. Check Cloudflare Worker invocation logs for CPU time and exceptions on both attempts against the current [Workers Free limits](https://developers.cloudflare.com/workers/platform/limits/).
2. Add two sample Residents using a Room and a Seat label. Give one an Opening Balance of ৳100.25 owed and the other ৳50.50 credit. Verify the labels, agreed Rent, and balance directions in the roster. Reopen both records and refresh each page.
3. Sign out. Try the Resident page again and confirm it redirects. Check that signed-out requests to list, read, and create Residents return HTTP 401.

The [authentication ticket](https://github.com/shaadahmmed/mess-management/issues/4) covers the remaining sign-in identifiers and account recovery.
