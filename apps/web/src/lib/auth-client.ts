import { createAuthClient } from "better-auth/react";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

// Better Auth client appends its `/api/auth` base path to `baseURL`. `credentials:
// "include"` is required for the session cookie to round-trip cross-origin (the API
// runs on :3000, the web dev server on :5173).
export const authClient = createAuthClient({
  baseURL: API_URL,
  fetchOptions: { credentials: "include" },
});
