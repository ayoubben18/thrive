# AGENTS.md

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
