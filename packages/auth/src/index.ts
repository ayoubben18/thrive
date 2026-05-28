import { db, schema } from "@thrive/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

// Email/password only for the tracer bullet. Better Auth reads BETTER_AUTH_SECRET
// and BETTER_AUTH_URL from the environment (loaded via @thrive/db's env module).
//
// `trustedOrigins` must list every browser origin that sends credentialed requests.
// Better Auth runs its origin/CSRF check (separate from CORS) on any state-changing
// request that carries a Cookie, comparing the Origin header against this list (which
// otherwise defaults to just BETTER_AUTH_URL). The web dev server runs on :5173, so
// without it the browser sign-up/sign-in is rejected with 403 INVALID_ORIGIN once a
// cookie is present.
//
// Native iOS/Android sends no Origin header (so the check never fires there), but
// Expo Go opens the app via an `exp://...` deep link and Expo for Web runs at
// `http://localhost:8081`, both of which DO present an Origin. The `thrive://` scheme
// matches the `expo.scheme` in apps/mobile/app.json and is what production deep links
// will use. Better Auth supports `<scheme>://` and wildcard patterns directly.
//
// Note: Better Auth disables this check when NODE_ENV=test (skipOriginCheck = isTest()),
// so it can only be verified live against a running server, not via `bun test`.
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true },
  trustedOrigins: [
    "http://localhost:5173", // web dev
    "http://localhost:8081", // expo web dev
    "thrive://", // production mobile scheme
    "exp://", // expo go dev (all LAN URLs share this scheme)
  ],
});

export type Auth = typeof auth;
