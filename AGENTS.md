# AGENTS.md

## Orientation

This is a Bun + Turborepo monorepo. The shell + auth tracer bullet ships in
`apps/{api,web,mobile}` + `packages/{auth,db,tsconfig}`. There is **no Thrive domain code
yet** — see [`CONTEXT.md`](./CONTEXT.md) for the language those features will eventually
speak.

Before doing work, read the canonical docs in this order:

1. [`README.md`](./README.md) — setup, run, ports
2. [`docs/architecture/tech-stack.md`](./docs/architecture/tech-stack.md) — stack rationale,
   versions, gotchas
3. [`docs/adr/`](./docs/adr/) — accepted decisions (don't re-litigate)
4. [`CONTEXT.md`](./CONTEXT.md) — ubiquitous language for domain work

Per-task context lives at `docs/tasks/<task>/progress-tracker.md` — that's the single
source of truth, including mission summaries from prior sessions.

### Gotchas worth knowing up front

- **Bun workspaces default to `isolated`** (pnpm-style). Expo/Metro requires `hoisted` —
  set in `bunfig.toml`. The pnpm `.npmrc node-linker` does **not** apply to Bun.
- **One React version per monorepo** — Expo SDK pins exact `react`/`react-dom`. Don't add a
  caret range; both `apps/web` and `apps/mobile` must use the same exact version.
- **Postgres is on host port 5433** (5432 was already taken on a dev machine). `DATABASE_URL`
  reflects this.
- **Better Auth's `trustedOrigins` ≠ CORS.** Origin check only fires when a Cookie is
  present, and is disabled under `NODE_ENV=test` (so `bun test` can't catch a misconfigured
  origin — verify live). If you add a new web origin, update **both** `cors.origin`
  (`apps/api/src/app.ts`) and `trustedOrigins` (`packages/auth/src/index.ts`).
- **Tests need Docker Postgres up + migrated** (`bun run db:up && bun run db:migrate`).
- **Clean up after yourself.** When you open a cmux browser window/tab to verify a change or take a screenshot, close it as soon as you're done. Same rule for background processes, temp files, and scratch worktrees — always tear down what you spun up so the next session starts from a clean surface.

<!-- ab-method:start -->
## AB Method

This project uses the AB Method. Before running any AB Method workflow,
check `.ab-method/structure/index.yaml` — it defines where each workflow
reads from and writes to. Paths are user-configurable; never hardcode them.

Workflows are available as skills (prefix `ab-`). Invoke one explicitly
with `/skills` or `$ab-<name>`, or describe your intent and Codex will
match it:

- `ab-analyze-project` — full architecture sweep
- `ab-create-task` — define a task, break it into TDD missions
- `ab-create-task-from-handoff` — resume a handoff spun off mid-grill into a task
- `ab-create-goal` — produce a prompt for an autonomous /goal loop
- `ab-extend-goal` — extend an existing goal
- `ab-resume-task` — continue an existing task
- `ab-extend-task` — append missions to a task
- `ab-update-architecture` — refresh architecture docs

Principles: always grill before defining work (`grill-with-docs`); every
mission runs through `tdd` (red-green-refactor); `progress-tracker.md` is
the single source of truth per task. When a tangent surfaces mid-grill that
deserves its own task, capture it with the `handoff` skill under
`docs/handoffs/` instead of derailing — resume it later with
`ab-create-task-from-handoff`.
<!-- ab-method:end -->
