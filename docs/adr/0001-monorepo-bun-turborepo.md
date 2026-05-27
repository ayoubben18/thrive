# Monorepo on Bun + Turborepo

Thrive is one product with three deliverables (Elysia API, React web, Expo mobile) plus
shared DB/auth code, so we use a single monorepo. We chose **Bun** as both package manager
and backend runtime — Elysia is Bun-native and runs fastest there — with **Turborepo** for
task orchestration and **Bun workspaces** for linking.

## Considered options

- **pnpm + Node** — most battle-tested for Expo/RN, but Elysia loses its native runtime and
  runs via a Node adapter.
- **Nx** — more power and generators, more upfront config than this team needs.

## Consequences

React Native does not love Bun's default linker, so we set `node-linker=hoisted` in
`.npmrc` and point Metro `watchFolders` at the repo root. This is the price of running
Elysia on Bun; it is contained to mobile tooling config.
