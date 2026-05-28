import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";

// Turbo runs tasks with the cwd set to each package, so we can't rely on Bun's
// implicit cwd .env loading. Resolve the monorepo-root .env from this file's
// location instead, so the DB client and drizzle-kit see the same DATABASE_URL
// no matter where the process was started. Real env vars take precedence.
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
config({ path: resolve(repoRoot, ".env") });

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error(
    "DATABASE_URL is not set. Copy .env.example to .env at the repo root (Postgres on host port 5433).",
  );
}

export const DATABASE_URL = url;
