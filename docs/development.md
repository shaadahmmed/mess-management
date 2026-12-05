# Development

Install Bun 1.4.2 and Node.js 22.12 or newer. Bun manages the workspace and runs its scripts. Vite and Wrangler run on Node.js. Use the [root manifest](../package.json) and the [web workspace manifest](../apps/web/package.json) for commands.

## Run locally

1. Run `bun install` from the repo root.
2. Create a development database or branch in Neon. Copy [the example](../apps/web/.dev.vars.example) to `apps/web/.dev.vars` and fill in the connection URL and Manager email. Generate a secret with `openssl rand -base64 32`. Set `MIGRATION_DATABASE_URL` to the direct connection URL if `DATABASE_URL` is pooled.
3. Run `bun run db:migrate`.
4. Provision the development Manager privately. In Bash, enter a password with 12–128 characters when prompted.

   ```bash
   read -rsp 'Manager password: ' manager_password
   printf '\n'
   printf '%s' "$manager_password" | bun run manager:provision
   unset manager_password
   ```

5. Run `bun run dev` and open [localhost on port 3000](http://localhost:3000). Use the hostname in `BETTER_AUTH_URL` so the browser origin and session cookies match.

Use a dedicated development database and sample Resident data. For fully local PostgreSQL, the app can connect to a [local Neon HTTP proxy](https://github.com/TimoWilhelm/local-neon-http-proxy) on `127.0.0.1:4444` when the database URL hostname is `127.0.0.1`. Use the PostgreSQL port in the URL for Drizzle migrations. Proxy versions that use the mock endpoint allowlist require a `neon_control_plane.endpoints` table with `endpoint_id text` and `allowed_ips text` in the proxy's database.

For schema changes, update [the schema](../apps/web/src/server/schema.ts) and run `bun run --cwd apps/web db:generate`. Commit the generated migration and metadata. Apply migrations to a development database before using them in a hosted environment.
