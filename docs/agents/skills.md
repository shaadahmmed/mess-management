# Implementation skills

| Work | Skills |
| --- | --- |
| Design a Solid screen or shared component | [Emil design engineering](https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng) for layout, typography, and interaction details. Consult [pick UI library](https://github.com/emilkowalski/skills/tree/main/skills/pick-ui-library) when considering a component dependency. |
| Add or change motion | Use [animate](https://github.com/emilkowalski/skills/tree/main/skills/animate) to choose purpose, timing, and easing. Use [review animations](https://github.com/emilkowalski/skills/tree/main/skills/review-animations) before handoff. Check narrow and touch layouts using [mobile native](https://github.com/emilkowalski/skills/tree/main/skills/mobile-native). |
| Change Solid routing or rendering | Read [Solid Start](https://github.com/TanStack/router/tree/main/packages/solid-start/skills/solid-start) and its [Start core prerequisite](https://github.com/TanStack/router/tree/main/packages/start-client-core/skills/start-core). |
| Change API routes or middleware | Use the official [Hono skill](https://github.com/honojs/skills/tree/main/skills/hono). |
| Change Manager authentication | Use the official Better Auth skills `better-auth-best-practices` for configuration and adapters, `email-and-password-best-practices` for credential flows, and `better-auth-security-best-practices` for sessions, origins, and rate limits. Use `create-auth` when scaffolding a new auth flow. |
| Change database access or migrations | Use [Neon](https://github.com/neondatabase/agent-skills/tree/main/skills/neon) and [Neon Postgres](https://github.com/neondatabase/agent-skills/tree/main/skills/neon-postgres) for connections and migrations. |
| Change Worker configuration or build | Use [Workers best practices](https://github.com/cloudflare/skills/tree/main/skills/workers-best-practices) and [frameworks on Cloudflare](https://github.com/cloudflare/skills/tree/main/skills/frameworks-on-cloudflare). Use [Wrangler](https://github.com/cloudflare/skills/tree/main/skills/wrangler) for this project's Wrangler config. |

Reuse the native Solid primitives in [ui.tsx](../../apps/web/src/ui.tsx) and the shared tokens in [styles.css](../../apps/web/src/styles.css). Use motion for feedback and occasional entrances. Keep roster navigation and financial values stable. Respect reduced motion and show hover feedback only on devices that support it.
