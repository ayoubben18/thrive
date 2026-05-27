# API transport: Elysia + Eden Treaty (not tRPC / hand-written REST)

The API is **Elysia**, and clients (web and mobile) talk to it through **Eden Treaty**
(`@elysiajs/eden`), which derives a fully typed client from the server's exported
`type App`. We get end-to-end type safety without a separate schema/codegen step, and both
clients consume the API the same way.

## Considered options

- **tRPC** — similar DX but not Bun/Elysia-native; Eden is the idiomatic Elysia path.
- **Hand-written REST + OpenAPI codegen** — more boilerplate, types drift from the server.

## Consequences

Web and mobile import `type App` from `apps/api` as a **type-only** import — acceptable
zero-runtime coupling. If runtime code ever needs sharing, extract the Elysia app into a
`packages/api`. The client is only as good as the server's inferred types, so route
handlers must keep their validation/return types explicit.
