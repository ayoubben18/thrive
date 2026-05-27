# Authentication: Better Auth (self-hosted) with Drizzle adapter

Authentication is **Better Auth**, self-hosted in `packages/auth` and mounted on Elysia via
`.mount(auth.handler)`. It owns its own tables in our Postgres via the **Drizzle adapter**,
so user/session data stays in our database rather than a third-party service. This is a
lock-in-carrying choice (auth providers are expensive to swap) made deliberately for data
ownership and cost.

## Considered options

- **Clerk / Auth0** — faster to start, but hosted, pricier at scale, and our user data lives
  off-platform.
- **Lucia / Auth.js** — Lucia is winding down as a library; Auth.js is web/Next-centric and
  weaker for a shared backend serving both web and React Native.

## Consequences

Cross-platform sessions need care: Elysia requires CORS `credentials: true` and
`trustedOrigins` covering the mobile scheme (`thrive://`) and `exp://` dev ranges; mobile
stores the session in `expo-secure-store` via `@better-auth/expo/client`. Auth tables are
generated into the Drizzle schema by the Better Auth CLI — the auth config is the source of
truth for that schema.
