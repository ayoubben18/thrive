import { app } from "./app";

// Clients (web/mobile) import this type-only for Eden Treaty's typed client.
export type { App } from "./app";

const port = Number(process.env.PORT ?? 3000);

app.listen(port);

console.log(`🦊 Thrive API running at http://localhost:${app.server?.port ?? port}`);
