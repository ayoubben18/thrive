# CLAUDE.md

This file is the project-level context for Claude Code. The full guide for any agent
(including Claude) is [`AGENTS.md`](./AGENTS.md) — read that first.

## Quick orientation

- **What's here:** monorepo shell + auth tracer bullet only. No Thrive domain code yet.
- **Setup + run + ports:** [`README.md`](./README.md).
- **Architecture + ADRs:** [`docs/architecture/`](./docs/architecture/) and
  [`docs/adr/`](./docs/adr/).
- **Domain language for future work:** [`CONTEXT.md`](./CONTEXT.md).
- **Per-task state:** `docs/tasks/<task>/progress-tracker.md` (single source of truth).
- **Terminals + browser:** drive everything through cmux — use the `cmux-workspace`, `cmux-browser`, `cmux`, `cmux-settings`, `cmux-customization`, `cmux-keyboard-shortcuts`, `cmux-markdown`, and `cmux-diagnostics` skills instead of ad-hoc shells or external browsers.
- **Always clean up what you opened.** Close cmux browser windows/tabs as soon as you're done with them (e.g. after verifying a UI change or screenshotting). Don't leave stray surfaces behind — same goes for background processes, temp files, and scratch worktrees.

## How to work in this repo

- Follow the **AB Method** — every mission goes through `tdd` (red-green-refactor) via the
  vertical-slice / tracer-bullet pattern. Don't write all tests up front. See `AGENTS.md`
  for the available `ab-*` skills.
- Test through **public interfaces**, not implementation details. Backend tests hit
  `app.handle(new Request(...))` or `auth.api.*`; web tests hit rendered DOM via Testing
  Library; mobile tests hit React Native components via `@testing-library/react-native`.
- The repo gate is `bun run lint && bun run typecheck && bun run test`. `pre-commit` runs
  Biome on staged files + Turbo typecheck; `pre-push` runs the full gate.

## Common pitfalls (re-stated for emphasis)

- **`bunfig.toml` must keep `[install] linker = "hoisted"`** — removing it breaks Metro.
- **Don't widen React versions to caret ranges** — exact pinning across `apps/web` and
  `apps/mobile` is what keeps Vitest + RN coexisting.
- **`trustedOrigins` is checked separately from CORS** and only when a cookie is present.
  It's disabled under `NODE_ENV=test`, so `bun test` can't verify a new origin — verify
  live (curl with `-b cookie.txt` + `Origin: …`).
- **Postgres host port is 5433**, not 5432.
- **Eden Treaty imports are type-only:** `import type { App } from "@thrive/api"`. Never
  add `@thrive/api` as a runtime dependency on web/mobile.
- **Tokens live in `@thrive/tokens` — never hard-code colors.** Edit
  `packages/tokens/src/palette.ts`, then `bun run --filter '@thrive/tokens' build:css`.
  A sync test blocks `pre-push` if `tokens.css` drifts from `palette.ts`.
- **shadcn CLI is `bunx shadcn@latest`, never `pnpm dlx`** — this is a Bun repo.
- **Web app template is `vite`, not `next`** — `apps/web` is a Vite SPA; any docs or
  shadcn-CLI commands that default to Next.js need `--template vite`.
- **shadcn `add` rejects this repo's `components.json`.** Both `packages/ui` (web) and
  `apps/mobile` were hand-scaffolded against the `base-nova` / `nativewind` registries.
  Adding new primitives: fetch JSON from `ui.shadcn.com/r/styles/base-nova/<n>.json`
  (web) or `reactnativereusables.com/r/nativewind/<n>.json` (mobile), then apply
  `--rtl` (`text-left`→`text-start`, `pr-N`→`pe-N`, `pl-N`→`ps-N`, `right-N`→`end-N`,
  `left-N`→`start-N`) and `--pointer` (`cursor-pointer` on Button cva) transforms by
  hand. README has the recipe.
- **Tailwind v4 web bridge is fragile.** `apps/web/src/index.css` must keep all four
  imports (`tailwindcss`, `tw-animate-css`, `shadcn/tailwind.css`,
  `@thrive/tokens/tokens.css`) plus the `@theme inline` color/radius mapping plus the
  `@source "../../../packages/ui/src/**/*.{ts,tsx}"` directive (Tailwind v4 won't scan
  workspace deps unless told). Drop any of these and the app renders unstyled.
- **Mobile NativeWind config is `.ts` and imports `@thrive/tokens`.** Don't convert it
  back to `.js`. `darkMode: 'class'` + `useColorScheme()` from `nativewind` drive the
  swap; colors are `var(--name)` against the CSS variables in `tokens.css`.
- **`@rn-primitives/*` + `lucide-react-native` must stay in `apps/mobile/jest.config.js`
  `transformIgnorePatterns` allow-list.** Untranspiled JSX-shipping deps that RNR pulls
  in will throw `SyntaxError: Unexpected token '<'` in Jest otherwise.
- **RNR `Alert` requires a `LucideIcon` even when the design hides one** — pass
  `CircleAlert` (or any sensible icon) instead of forking the primitive.
