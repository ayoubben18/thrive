# Task: Monorepo Shell + Auth Tracer Bullet

**Status**: Brainstormed
**Type**: Full-stack
**Created**: 2026-05-27

## Problem

Thrive has no codebase yet. We need a clean monorepo shell that boots all three
deliverables (Elysia API, Vite React web, Expo mobile) and a single vertical slice —
email/password authentication — proven end-to-end, so domain work can start on solid
ground.

## Outcome

`docker compose up` + the dev servers give a working app where a User can sign up and log
in on both web and mobile, the session persists (cookie on web, SecureStore on mobile),
Better Auth data lives in Postgres via Drizzle, and Eden Treaty types flow from the API to
both clients. No Thrive domain features yet; AI is deferred (Gemini key copied, unused).

## Constraints / Notes

- **Stack** (see `docs/architecture/tech-stack.md` + ADRs 0001–0004): Bun + Turborepo,
  Elysia + Eden Treaty, React 19 + Vite, Expo + Expo Router, Better Auth (Drizzle adapter),
  Drizzle + Postgres (Docker), Tailwind v4 / NativeWind. Email/password auth only.
- **Expo-in-monorepo footguns:** `node-linker=hoisted` in `.npmrc`; Metro `watchFolders` →
  repo root. One RN version per repo.
- **Cross-platform auth:** CORS `credentials: true`; `trustedOrigins` includes `thrive://`
  and `exp://` dev ranges. Web = `better-auth/react`; mobile = `@better-auth/expo/client` +
  `expo-secure-store`.
- **Type sharing:** clients `import type { App }` from `apps/api` (type-only).
- **AI:** copy the real `GEMINI_API_KEY` from `../zinpage/.env` into thrive's gitignored
  `.env`; `.env.example` gets a placeholder only. Build no AI code.
- **Reference:** github.com/karume-lab/hackjs mirrors this stack.

## Missions
- [ ] Mission 1: Repo — Bun + Turborepo workspace skeleton (root `package.json`, `turbo.json`, `.npmrc` hoisted, `packages/tsconfig`, `.gitignore`, `.env` + `.env.example`, `docker-compose.yml` Postgres). Verify: `bun install` resolves, `turbo` pipeline valid, Postgres container accepts connections.
- [ ] Mission 2: Backend — `packages/db` (Drizzle client + `drizzle.config`) + `packages/auth` (Better Auth + Drizzle adapter, email/password, generated auth schema, migrations). Test: `bun test` integration — signup then login persists a user + session row in Docker Postgres.
- [ ] Mission 3: Backend — `apps/api` Elysia server: CORS (`credentials: true`), `.mount(auth.handler)`, `GET /health`, `export type App`. Test: `bun test` over the Elysia handle — `/health` 200 and signup/sign-in round-trip returns a session cookie.
- [ ] Mission 4: Web — `apps/web` Vite + React 19 + Tailwind v4 + TanStack Query + Eden client + `better-auth/react`: signup/login/logout + "logged in as X" view. Test: Vitest + Testing Library on the auth flow; verified live against the API.
- [ ] Mission 5: Mobile — `apps/mobile` Expo + Expo Router + NativeWind + Eden client + `@better-auth/expo/client` (SecureStore) + Metro monorepo config: signup/login/logout screens + logged-in screen. Test: `@testing-library/react-native` component test; full flow verified by running Expo against the API.
- [ ] Mission 6: Full-stack — run everything together; verify signup→login→session persistence on web (cookie) and mobile (SecureStore); write root `README.md` (run instructions) and update `AGENTS.md`/`CLAUDE.md`.

## Mission Summaries
_Filled in as each mission completes. Future missions read these for context._
