# Keep authentication in Hono

Run Better Auth in the Hono API and let the TanStack Start Solid UI call that API on the same origin. Hono owns the session checks and account provisioning, giving the UI and API one authentication boundary. The preapproved Manager signs in with a password and any one of their username, email, or assigned phone number. [Better Auth Hono integration](https://better-auth.com/docs/integrations/hono)

## Consequences

The project operator handles Manager account setup and password recovery manually for the first release. The phone number serves as an assigned sign-in identifier, and the password authenticates the Manager. Verify password sign-in on Workers Free with the chosen Better Auth version and database adapter before release. [Better Auth phone sign-in](https://better-auth.com/docs/plugins/phone-number#sign-in-with-phone-number) · [Better Auth Cloudflare guide](https://better-auth.com/docs/guides/cloudflare) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
