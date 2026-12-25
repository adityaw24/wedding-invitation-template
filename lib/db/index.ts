import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

function connect() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");

  const pool = new Pool({ connectionString, max: 5, idleTimeoutMillis: 5_000 });
  // An idle connection dropped by the server must not crash the process.
  pool.on("error", (err) => console.error("db: idle client error", err));
  attachDatabasePool(pool);
  return drizzle({ client: pool, schema });
}

const cache = globalThis as unknown as { weddingDb?: ReturnType<typeof connect> };

/** Connects on first use, so builds work without a database. */
export function getDb() {
  return (cache.weddingDb ??= connect());
}

export * from "./schema";
