import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { DATABASE_URL } from "./env";
import * as schema from "./schema";

// One shared postgres.js connection + Drizzle instance for the whole monorepo.
const client = postgres(DATABASE_URL);

export const db = drizzle(client, { schema });
export type Database = typeof db;
