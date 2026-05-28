import { cors } from "@elysiajs/cors";
import { auth } from "@thrive/auth";
import { Elysia } from "elysia";

// Web dev clients send an Origin header and need credentialed CORS to carry the
// session cookie. Native mobile sends no Origin — it's gated by Better Auth's
// `trustedOrigins` instead (wired up with the mobile client).
const webOrigins = ["http://localhost:5173", "http://localhost:8081"];

export const app = new Elysia()
  .use(
    cors({
      origin: webOrigins,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      credentials: true,
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  )
  .get("/health", () => ({ status: "ok" }))
  .mount(auth.handler);

export type App = typeof app;
