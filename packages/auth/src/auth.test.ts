import { afterAll, expect, test } from "bun:test";
import { db, session, user } from "@thrive/db";
import { eq } from "drizzle-orm";
import { auth } from "./index";

// Unique per run so repeated runs don't collide on the unique email constraint.
const email = `tracer-${Date.now()}@thrive.test`;
const password = "correct-horse-battery-staple";

afterAll(async () => {
  // Cascade removes the session/account rows too.
  await db.delete(user).where(eq(user.email, email));
});

test("signUpEmail persists a user row in Postgres", async () => {
  const res = await auth.api.signUpEmail({
    body: { email, password, name: "Tracer Bullet" },
  });
  expect(res.user.email).toBe(email);

  const rows = await db.select().from(user).where(eq(user.email, email));
  expect(rows).toHaveLength(1);
});

test("signInEmail authenticates and persists a session row", async () => {
  const res = await auth.api.signInEmail({ body: { email, password } });
  expect(res.user.email).toBe(email);

  const sessions = await db
    .select()
    .from(session)
    .innerJoin(user, eq(session.userId, user.id))
    .where(eq(user.email, email));
  expect(sessions.length).toBeGreaterThanOrEqual(1);
});

test("signInEmail rejects an incorrect password", async () => {
  await expect(
    auth.api.signInEmail({ body: { email, password: "wrong-password" } }),
  ).rejects.toThrow();
});
