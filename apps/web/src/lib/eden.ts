import { treaty } from "@elysiajs/eden";
import type { App } from "@thrive/api";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

// Typed client generated from the API's `App` type (type-only import — no runtime
// coupling). `credentials: "include"` carries the Better Auth session cookie on
// cross-origin requests.
export const eden = treaty<App>(API_URL, {
  fetch: { credentials: "include" },
});
