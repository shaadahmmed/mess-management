# Development

Install Bun 1.4.2 and Node.js 22.12 or newer. Bun manages the workspace and runs its scripts. Vite and Wrangler run on Node.js. Use the [root manifest](../package.json) and the [web workspace manifest](../apps/web/package.json) for commands.

## Run locally

1. Run `bun install` from the repo root.
2. Run `docker compose up -d --wait` from the repo root. [Compose](../compose.yaml) starts PostgreSQL at `127.0.0.1:5542` and the Neon HTTP proxy at `127.0.0.1:4444`. If your Podman Compose provider lacks `--wait`, run `podman compose up -d` and check `podman compose ps` until both services are healthy.
3. If `apps/web/.env.local` is missing, copy [the example](../apps/web/.dev.vars.example) there, generate `BETTER_AUTH_SECRET` with `openssl rand -base64 32`, and choose a Manager email. Use either `apps/web/.env.local` or `apps/web/.dev.vars`. When both files exist, Cloudflare reads `.dev.vars`.
4. Run `bun run db:migrate`.
5. Provision the development Manager privately. In Bash, enter a password with 12–128 characters when prompted.

   ```bash
   read -rsp 'Manager password: ' manager_password
   printf '\n'
   printf '%s' "$manager_password" | bun run manager:provision
   unset manager_password
   ```

6. Run `bun run dev` and open [localhost on port 3000](http://localhost:3000). Use the hostname in `BETTER_AUTH_URL` so the browser origin and session cookies match.

Use sample Resident data. `docker compose down` stops the local services and preserves the database volume.

To use a hosted Neon development branch, set `DATABASE_URL` to its pooled URL and `MIGRATION_DATABASE_URL` to its direct URL. See [Deployment](deployment.md) for hosted settings.

For schema changes, update [the schema](../apps/web/src/server/schema.ts) and run `bun run --cwd apps/web db:generate`. Commit the generated migration and metadata. Apply migrations to a development database before using them in a hosted environment.
