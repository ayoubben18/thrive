# Tech Stack

> Established by the `monorepo-shell-auth` task (greenfield). Versions are "latest stable
> as of 2026-05" unless pinned; missions install the current release.

## Runtime & monorepo

- **Bun** — package manager AND backend runtime (Elysia runs native on Bun).
- **Turborepo** — task orchestration (`build`, `dev`, `test`, `lint`, `check-types`).
- **Bun workspaces** — `apps/*` and `packages/*`.
- **`.npmrc` with `node-linker=hoisted`** — required for React Native / Expo module
  resolution in the monorepo.

## Layout

```
thrive/
├─ apps/
│  ├─ api/      Elysia (Bun). Mounts Better Auth, exposes /health, exports `type App`.
│  ├─ web/      Vite + React 19 SPA. Eden client + Better Auth react client.
│  └─ mobile/   Expo (Expo Router) + NativeWind. Eden client + Better Auth expo client.
├─ packages/
│  ├─ db/       Drizzle ORM schema + client + drizzle.config + migrations.
│  ├─ auth/     Better Auth server instance (Drizzle adapter) + shared config/types.
│  └─ tsconfig/ Shared base tsconfig(s).
├─ docker-compose.yml   Postgres for local dev.
├─ turbo.json
├─ package.json         Bun workspaces + root scripts.
├─ .npmrc               node-linker=hoisted
├─ .env / .env.example
```

## Frameworks & libraries

- **Backend:** Elysia (HTTP), `@elysiajs/cors`. End-to-end types via **Eden Treaty**
  (`@elysiajs/eden`) — clients import `type App` from `apps/api` (type-only) for a fully
  typed API client.
- **Web:** React 19 + **Vite**, **TanStack Query** for data fetching, **Tailwind CSS v4**.
- **Mobile:** **Expo** + **Expo Router**, **NativeWind** (Tailwind for RN),
  **expo-secure-store** for session storage.
- **Auth:** **Better Auth**, email/password for now. Mounted on Elysia via
  `.mount(auth.handler)` (default base path `/api/auth`). Uses the **Drizzle adapter**.
  Mobile uses `@better-auth/expo/client`; web uses `better-auth/react`.
- **Database:** **PostgreSQL** (Docker for local dev) via **Drizzle ORM** + **drizzle-kit**
  migrations. Better Auth tables are generated into the Drizzle schema via the Better Auth
  CLI.
- **AI:** **Google Gemini** — deferred. A real `GEMINI_API_KEY` lives in the gitignored
  `.env`; `.env.example` carries the placeholder. No AI package/endpoints in the shell.

## Entry points

- API: `apps/api/src/index.ts` → `Elysia().listen(...)`.
- Web: `apps/web` Vite dev server.
- Mobile: `apps/mobile` Expo dev server (Metro).
- DB: `docker compose up -d` (Postgres), then `bun run db:migrate`.

## External services

- Postgres (local: Docker; prod: TBD).
- Google Gemini API (deferred; key present).

## Testing

- **Backend (`apps/api`, `packages/auth`, `packages/db`):** integration-first with
  **`bun test`**, run against the Docker Postgres. The auth integration test (signup →
  login → session persisted) is the tracer-bullet spec.
- **Web (`apps/web`):** **Vitest** + **@testing-library/react** for the auth flow
  components; verified live against the running API.
- **Mobile (`apps/mobile`):** component tests with **@testing-library/react-native**;
  full auth flow verified by running the Expo app against the API (RN e2e/Detox is out of
  scope for the shell).
- **Pure scaffolding steps** (workspace init, Vite/Expo bootstrap) have no meaningful unit
  test — their verification is "installs, type-checks, builds, and boots".

## Constraints / gotchas

- **Expo-in-monorepo:** Metro must resolve from the repo root — set `watchFolders` to the
  workspace root and rely on `node-linker=hoisted`. React Native tolerates only one version
  per monorepo.
- **Cross-platform auth:** Elysia needs CORS `credentials: true` and `trustedOrigins`
  including the mobile scheme (`thrive://`) plus `exp://` ranges in development.
- **App type sharing:** web/mobile import `type App` from `apps/api` as a **type-only**
  import (zero runtime coupling). Extract to a `packages/api` later only if runtime sharing
  is ever needed.
