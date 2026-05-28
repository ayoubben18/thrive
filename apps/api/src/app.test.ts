import { afterAll, expect, test } from "bun:test";
import { db, user } from "@thrive/db";
import { eq } from "drizzle-orm";
import { app } from "./app";

// Requests target BETTER_AUTH_URL's origin so Better Auth's origin check passes.
const base = "http://localhost:3000";
// Unique per run so repeated runs don't collide on the unique email constraint.
const email = `api-tracer-${Date.now()}@thrive.test`;
const password = "correct-horse-battery-staple";

afterAll(async () => {
  // Cascade removes the session/account rows too.
  await db.delete(user).where(eq(user.email, email));
});

const json = (path: string, body: unknown) =>
  new Request(`${base}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

test("GET /health returns 200", async () => {
  const res = await app.handle(new Request(`${base}/health`));
  expect(res.status).toBe(200);
});

test("POST /api/auth/sign-up/email signs up and sets a session cookie", async () => {
  const res = await app.handle(
    json("/api/auth/sign-up/email", { email, password, name: "API Tracer" }),
  );
  expect(res.status).toBe(200);
  expect(res.headers.get("set-cookie")).toContain("session_token");
});

test("POST /api/auth/sign-in/email signs in and sets a session cookie", async () => {
  const res = await app.handle(json("/api/auth/sign-in/email", { email, password }));
  expect(res.status).toBe(200);
  expect(res.headers.get("set-cookie")).toContain("session_token");
});

test("responds with credentialed CORS headers for a cross-origin request", async () => {
  const res = await app.handle(
    new Request(`${base}/health`, { headers: { origin: "http://localhost:5173" } }),
  );
  expect(res.headers.get("access-control-allow-credentials")).toBe("true");
  expect(res.headers.get("access-control-allow-origin")).toBe("http://localhost:5173");
});
