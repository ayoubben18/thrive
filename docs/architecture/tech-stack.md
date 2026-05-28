# Tech Stack

> Established by the `monorepo-shell-auth` task (greenfield). Versions are "latest stable
> as of 2026-05" unless pinned; missions install the current release.

## Runtime & monorepo

- **Bun** — package manager AND backend runtime (Elysia runs native on Bun).
- **Turborepo** — task orchestration (`build`, `dev`, `test`, `lint`, `format`, `typecheck`).
- **Bun workspaces** — `apps/*` and `packages/*`.
- **`bunfig.toml` with `[install] linker = "hoisted"`** — required for React Native / Expo
  module resolution. Bun defaults workspaces to `isolated` (pnpm-style symlinks), which
  breaks Metro. (Note: pnpm's `.npmrc node-linker=hoisted` does **not** apply to Bun.)

## Layout

```
thrive/
├─ apps/
│  ├─ api/      Elysia (Bun). Mounts Better Auth, exposes /health, exports `type App`.
│  ├─ web/      Vite + React 19 SPA. Eden client + Better Auth react client + shadcn/Base UI.
│  └─ mobile/   Expo (Expo Router) + NativeWind. Eden client + Better Auth expo client +
│               react-native-reusables.
├─ packages/
│  ├─ db/       Drizzle ORM schema + client + drizzle.config + migrations.
│  ├─ auth/     Better Auth server instance (Drizzle adapter) + shared config/types.
│  ├─ tokens/   Shared design tokens (`b4hIFLRbO` palette): `palette.ts` (JS, mobile) +
│  │            `tokens.css` (`:root` + `.dark` CSS vars, web/mobile). Single source of truth.
│  ├─ ui/       Web component library (`@thrive/ui`) — shadcn primitives on Base UI v1
│  │            (`@base-ui/react`), `base-nova` style, `--rtl` + `--pointer` baked in.
│  └─ tsconfig/ Shared base tsconfig(s).
├─ docker-compose.yml   Postgres for local dev (host port 5433).
├─ turbo.json
├─ package.json         Bun workspaces + root scripts.
├─ bunfig.toml          [install] linker = "hoisted"
├─ .env / .env.example
```

## Frameworks & libraries

- **Backend:** Elysia (HTTP), `@elysiajs/cors`. End-to-end types via **Eden Treaty**
  (`@elysiajs/eden`) — clients import `type App` from `apps/api` (type-only) for a fully
  typed API client.
- **Web:** React 19 + **Vite**, **TanStack Query** for data fetching, **Tailwind CSS v4**,
  **shadcn/ui with Base UI v1** (`--base base`, `base-nova` style, `--rtl` + `--pointer`
  baked in) — primitives live in `packages/ui` (`@thrive/ui`); app-level CSS at
  `apps/web/src/index.css` wires Tailwind + the shadcn `@theme inline` bridge + the shared
  tokens. See "UI + theming" below.
- **Mobile:** **Expo** + **Expo Router**, **NativeWind v4** (Tailwind for RN, pins TW v3),
  **expo-secure-store** for session storage, **react-native-reusables** primitives in
  `apps/mobile/src/components/ui/` (RNR is the shadcn-shaped port for RN). NativeWind
  `darkMode: 'class'` + `useColorScheme()` toggle.
- **Auth:** **Better Auth**, email/password for now. Mounted on Elysia via
  `.mount(auth.handler)` (default base path `/api/auth`). Uses the **Drizzle adapter** —
  import path **`better-auth/adapters/drizzle`** (not the stale `@better-auth/drizzle-adapter`).
  Mobile uses `@better-auth/expo/client`; web uses `better-auth/react`.
- **Database:** **PostgreSQL** (Docker for local dev) via **Drizzle ORM** (postgres.js driver:
  `drizzle-orm/postgres-js` + `postgres`) + **drizzle-kit** migrations (`packages/db/migrations`,
  Biome-ignored). The DB client and `drizzle.config.ts` both load the **repo-root `.env`** via a
  cwd-independent `dotenv` loader (path resolved from `import.meta.url`), since Turbo runs tasks
  per-package. Better Auth tables (`user`/`session`/`account`/`verification`) are generated into
  the Drizzle schema via `@better-auth/cli generate`.
- **AI:** **Google Gemini** — deferred. A real `GEMINI_API_KEY` lives in the gitignored
  `.env`; `.env.example` carries the placeholder. No AI package/endpoints in the shell.

## UI + theming

- **Single source of truth — `packages/tokens` (`@thrive/tokens`):** `palette.ts` (light +
  dark color tokens as JS, consumed by mobile Tailwind config) and `tokens.css` (`:root`
  light vars + `.dark` dark vars, imported by web + mobile CSS). The committed
  `tokens.css` is regenerated from `palette.ts` via `bun run --filter '@thrive/tokens'
  build:css`; a sync test in `@thrive/tokens` keeps the two artifacts in lockstep.
- **Web bridge (Tailwind v4 specific):** `apps/web/src/index.css` imports
  `tailwindcss` → `tw-animate-css` → `shadcn/tailwind.css` (custom variants + animation
  keyframes) → `@thrive/tokens/tokens.css` (the vars), then declares a `@theme inline`
  block that maps each `--color-*` Tailwind theme key to its `var(--*)` token, plus
  `@custom-variant dark (&:is(.dark *))`, plus `@source` directive to make Tailwind v4
  scan `packages/ui/src` for utility class usage. Without the `@theme inline` bridge,
  Tailwind v4 emits no `bg-primary`/`text-foreground` utilities; without `@source`, the
  primitives' classes are invisible to the scanner.
- **Mobile bridge (NativeWind v4 + TW v3):** `apps/mobile/global.css` imports
  `@thrive/tokens/tokens.css` first, then `@tailwind base/components/utilities`. The
  `tailwind.config.ts` uses `darkMode: 'class'` and maps `theme.extend.colors` to
  `var(--name)` references — same tokens, swapped at runtime by toggling the dark class
  via `useColorScheme()` from `nativewind`.
- **Dark + RTL toggles:** web — `apps/web/src/App.tsx` mounts `ThemeToggle` (flips
  `document.documentElement.classList.dark`) and an inline RTL button (flips `dir`).
  Mobile — `apps/mobile/app/index.tsx` mounts `ThemeToggle` which delegates to
  `useColorScheme().toggleColorScheme()`. The `b4hIFLRbO` preset is opinionated:
  `--radius: 0` (sharp corners), teal primary, no `destructive-foreground` (`text-white`
  hard-coded in Button instead).
- **Adding a primitive — web:** the shadcn `add` CLI rejects this repo's hand-scaffolded
  `components.json` shape. Fetch the source JSON directly from
  `https://ui.shadcn.com/r/styles/base-nova/<name>.json`, copy `tsx`/`css` files into
  `packages/ui/src/components/`, adapt the registry's `@/registry/base-nova/lib/utils`
  import to `../lib/utils`, drop any `"use client"` directive (Vite SPA), and apply the
  `--rtl` + `--pointer` transforms manually: `text-left` → `text-start`,
  `pr-N` → `pe-N`, `pl-N` → `ps-N`, `right-N` → `end-N`, `left-N` → `start-N`,
  `cursor-pointer` on Button cva. Export the new file from `packages/ui/package.json`
  under a per-component subpath.
- **Adding a primitive — mobile:** the `@react-native-reusables/cli` `add` command
  delegates to `bunx shadcn@latest add <url>` and hits the same `components.json`
  rejection. Fetch `https://reactnativereusables.com/r/nativewind/<name>.json`
  directly, copy into `apps/mobile/src/components/ui/`, adapt imports (`../../lib/utils`
  for `cn`, `./text` for the shared Text wrapper, `./icon` for the LucideIcon adapter).
  RNR `Alert` requires a `LucideIcon` even when the design omits one — pass
  `CircleAlert` (or similar) from `lucide-react-native` rather than forking the
  primitive.
- **Test contract across primitive swaps:** all auth-flow tests query by `role`,
  accessible name, and visible text — those signals survive the shadcn/Base UI and RNR
  primitives because both preserve a11y semantics (`role="button"`, `aria-label` /
  `accessibilityLabel`, `Alert`'s `role="alert"`). New behaviour-free refactors don't
  need new tests; new toggles and direction-aware utilities are pinned by their own
  smoke tests (`Theme.smoke.test.tsx`, `Rtl.smoke.test.tsx`, `ThemeToggle.test.tsx`).

## Tooling & quality gate

- **Biome** (v2.4+) — lint + format + import-sorting for the whole repo (one tool, one
  root `biome.json`; `vcs.useIgnoreFile` respects `.gitignore`, dot-dirs ignored by default).
  Run globally, not per-package. Root `package.json` scripts: `lint` → `biome check .`,
  `format` → `biome format --write .`, `check` → `biome check --write .` (autofix).
- **Turbo wiring:** Biome is exposed through a Turbo **root task** (`//#lint` in `turbo.json`),
  so `turbo run lint` runs the single root Biome pass while `typecheck`/`test` fan out
  per-package. This is why `lint` is *not* a per-package task.
- **Lefthook** (v2+) — git hooks; `bunx lefthook install` (also auto-run via the `prepare`
  script on `bun install`):
  - `pre-commit` (sequential): `bunx biome check --no-errors-on-unmatched --write {staged_files}`
    with `stage_fixed: true` (auto-fixes + re-stages; unfixable lint errors block the commit),
    then `bunx turbo run typecheck` — Turbo's cache makes this affected-only (changed packages
    re-run, rest are cache hits).
  - `pre-push`: `bunx turbo run lint typecheck test` across the repo (build is left to CI).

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
  workspace root and rely on `bunfig.toml` `linker = "hoisted"`. React Native tolerates only
  one version per monorepo.
- **Cross-platform auth:** Elysia needs CORS `credentials: true` and `trustedOrigins`
  including the mobile scheme (`thrive://`) plus `exp://` ranges in development.
- **App type sharing:** web/mobile import `type App` from `apps/api` as a **type-only**
  import (zero runtime coupling). Extract to a `packages/api` later only if runtime sharing
  is ever needed.
- **Tokens are the only source of color:** never hard-code colors in apps or `packages/ui`.
  Edit `packages/tokens/src/palette.ts`, then `bun run --filter '@thrive/tokens' build:css`
  to regenerate `tokens.css`. The sync test in `@thrive/tokens` blocks `pre-push` if you
  forget the regen.
- **Web shadcn bridge order is non-obvious:** the four imports in `apps/web/src/index.css`
  (`tailwindcss` → `tw-animate-css` → `shadcn/tailwind.css` → `@thrive/tokens/tokens.css`)
  must precede the `@theme inline` block, and the `@source` directive is what gets
  Tailwind v4 to scan `packages/ui/src` for class usage. Remove any of the four imports,
  the `@theme inline` block, or the `@source` directive and the app renders unstyled.
- **Mobile NativeWind v4 still pins Tailwind 3** — keep `tailwind.config.ts` on v3 syntax.
  Tokens are wired via `var(--name)` references against the CSS variables imported into
  `apps/mobile/global.css`; `darkMode: 'class'` + `useColorScheme()` from `nativewind`
  toggle the scheme.
