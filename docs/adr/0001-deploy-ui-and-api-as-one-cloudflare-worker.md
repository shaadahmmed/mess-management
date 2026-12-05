# Deploy the UI and API as one Cloudflare Worker

The first release serves one Mess with a $0 hosting budget. Deploy the TanStack Start Solid UI and the Hono API on one Cloudflare Worker using Workers Free, the included `workers.dev` address, and Neon Free for PostgreSQL. Solid Start has a documented Workers integration, and sharing one origin gives the UI and API one deployment to configure and release. [Solid hosting guide](https://tanstack.com/start/latest/docs/framework/solid/guide/hosting#cloudflare-workers--official-partner) · [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Neon plans](https://neon.com/docs/introduction/plans)

## Consequences

Bun runs the project tooling. The deployed application uses the Workers runtime and must fit the Free plan's CPU and request limits. Verify the combined UI and API build on Workers before release. [Workers runtime](https://developers.cloudflare.com/workers/vite-plugin/) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
