# Thrive

Tracks daily activities, learns which energize vs drain you, and surfaces ways to do more of
the energizing ones. See [`CONTEXT.md`](./CONTEXT.md) for the domain language.

This repo currently contains the **monorepo shell + auth tracer bullet**: API, web, and
mobile apps that share types and a real email/password auth flow backed by Postgres. No
Thrive domain features yet — those come next.

## Stack at a glance

Bun + Turborepo workspaces · Elysia (API) · Eden Treaty (typed client) · Better Auth
(Drizzle adapter) · Drizzle + Postgres · React 19 + Vite + Tailwind v4 + shadcn/ui on
Base UI v1 (web) · Expo + Expo Router + NativeWind v4 + react-native-reusables (mobile) ·
shared `@thrive/tokens` (palette + CSS variables) · Biome + Lefthook. Full rationale in
[`docs/architecture/tech-stack.md`](./docs/architecture/tech-stack.md) and ADRs under
[`docs/adr/`](./docs/adr/).

## Prerequisites

- **Bun** 1.3.1+ (`curl -fsSL https://bun.sh/install | bash`)
- **Docker** (for Postgres)
- **Xcode** / **Android Studio** — only if you want to run the mobile app on a simulator;
  Expo Web works without them.

## First-time setup

```bash
bun install                 # also runs `lefthook install` via the prepare script
cp .env.example .env        # then fill in BETTER_AUTH_SECRET — see below
bun run db:up               # starts Postgres on host port 5433
bun run db:migrate          # applies Drizzle migrations (creates auth tables)
```

Generate a real auth secret:

```bash
openssl rand -base64 32     # paste into BETTER_AUTH_SECRET in .env
```

`.env` is gitignored. `GEMINI_API_KEY` is a placeholder — AI work is deferred.

## Run it

Open three terminals (db is already running from setup):

```bash
# 1. API
bun run --filter '@thrive/api' dev          # http://localhost:3000

# 2. Web
bun run --filter '@thrive/web' dev          # http://localhost:5173

# 3. Mobile (pick one)
bun run --filter '@thrive/mobile' web       # http://localhost:8081 (browser)
bun run --filter '@thrive/mobile' ios       # iOS simulator
bun run --filter '@thrive/mobile' android   # Android emulator
bun run --filter '@thrive/mobile' start     # Expo Go via tunnel/LAN
```

Walk the flow on web or Expo Web: sign up → reload (session persists) → log out → log back
in. On native, the session is persisted in `expo-secure-store`; on web, in a `Lax`
`better-auth.session_token` cookie.

### Real-device mobile dev

Native apps can't reach `localhost:3000`. Point them at your machine's LAN IP:

```bash
EXPO_PUBLIC_API_URL=http://<your-lan-ip>:3000 bun run --filter '@thrive/mobile' start
```

## Ports

| Service     | Port | Source                              |
|-------------|------|-------------------------------------|
| Postgres    | 5433 | `docker-compose.yml` (host:5433 → container:5432; 5432 was taken) |
| API         | 3000 | `apps/api/src/index.ts`             |
| Web         | 5173 | `apps/web/vite.config.ts`           |
| Expo dev    | 8081 | Expo / Metro default                |

If you change the web port, also update `cors.origin` in `apps/api/src/app.ts` **and**
`trustedOrigins` in `packages/auth/src/index.ts` — Better Auth's origin check is independent
of CORS.

## Test, lint, typecheck

```bash
bun run lint            # Biome over the whole repo
bun run format          # Biome format --write
bun run check           # Biome check --write (autofix)
bun run typecheck       # tsc --noEmit fanned out via Turbo
bun run test            # all package test suites (needs Postgres up + migrated)
```

`pre-commit` runs Biome on staged files + Turbo typecheck (cache-affected only). `pre-push`
runs `turbo run lint typecheck test` over the whole repo. Both via Lefthook.

## Repo layout

```
apps/
  api/        Elysia server, mounts Better Auth, exports `type App`.
  web/        Vite + React 19 SPA. Uses @thrive/ui + @thrive/tokens.
  mobile/     Expo + Expo Router app. RNR primitives in src/components/ui/.
packages/
  auth/       Better Auth instance (Drizzle adapter).
  db/         Drizzle schema, client, migrations, drizzle.config.
  tokens/     Shared theme (b4hIFLRbO): palette.ts (JS) + tokens.css (vars).
  ui/         Web shadcn primitives on Base UI v1.
  tsconfig/   Shared base tsconfig.
docs/
  architecture/    tech-stack + frontend/backend patterns
  adr/             accepted architectural decisions
  tasks/           per-task progress trackers (single source of truth per task)
docker-compose.yml
turbo.json
bunfig.toml       [install] linker = "hoisted"  — required for Expo
```

## UI components and theming

The `b4hIFLRbO` palette lives in `packages/tokens` — never hard-code colors. To change
the theme, edit `packages/tokens/src/palette.ts` then regenerate the CSS file:

```bash
bun run --filter '@thrive/tokens' build:css
```

A sync test guards that `tokens.css` is regenerated; `pre-push` catches stale checkins.

### Toggle dark mode / RTL

Web: header buttons in `apps/web/src/App.tsx` flip `document.documentElement.classList`
(`.dark`) and `dir` (`ltr`/`rtl`). Mobile: header button in `apps/mobile/app/index.tsx`
calls `useColorScheme().toggleColorScheme()` from `nativewind`.

### Add a shadcn primitive (web)

The shadcn CLI rejects our hand-scaffolded `components.json` shape, so fetch the
registry source directly and apply the `--rtl` / `--pointer` transforms manually:

```bash
# from packages/ui/src/components/
curl -s https://ui.shadcn.com/r/styles/base-nova/<name>.json | jq -r '.files[].content' > <name>.tsx
```

Then in the file:

1. Change `@/registry/base-nova/lib/utils` → `../lib/utils`.
2. Drop any `"use client"` directive (Vite SPA, no RSC).
3. Apply `--rtl` transforms where they appear:
   `text-left` → `text-start`, `pr-N` → `pe-N`, `pl-N` → `ps-N`,
   `right-N` → `end-N`, `left-N` → `start-N`.
4. Apply `--pointer` (Button only): add `cursor-pointer` to the base cva class.
5. Add a per-component export to `packages/ui/package.json` so consumers can
   `import { X } from "@thrive/ui/components/<name>"`.

### Add a react-native-reusables primitive (mobile)

The RNR CLI delegates to `bunx shadcn add` and hits the same config rejection. Fetch
from the RNR registry:

```bash
# from apps/mobile/src/components/ui/
curl -s https://reactnativereusables.com/r/nativewind/<name>.json | jq -r '.files[].content' > <name>.tsx
```

Then adapt imports (`../../lib/utils` for `cn`, `./text`, `./icon`). Note: RNR `Alert`
requires a `LucideIcon` prop even when the design omits it — pass `CircleAlert` from
`lucide-react-native` rather than forking the primitive.

## What's not here yet

- **Thrive domain** (Activity / Energy / Pursuit / Pattern / Suggestion) — see
  `CONTEXT.md`. No domain code exists yet.
- **AI** — Gemini integration deferred. Key is in `.env`, unused.
- **CI/CD, deployment, prod infra.**
- **Production native builds** — Expo Web is the verified mobile surface; native iOS/Android
  builds run but haven't been device-tested.

## Working in this repo

The repo follows the [AB Method](./AGENTS.md): tasks live under `docs/tasks/<task>/` with
a `progress-tracker.md` as the single source of truth, and every mission goes through
red-green-refactor TDD. See [`AGENTS.md`](./AGENTS.md) for the workflow.
