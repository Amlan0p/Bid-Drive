import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

function getConnectionString(url: string): string {
  // Strip sslmode / channel_binding so getSslConfig() is the single source of truth
  // across pg versions and Neon pooled/direct URLs.
  try {
    const parsed = new URL(url);
    parsed.searchParams.delete("sslmode");
    parsed.searchParams.delete("channel_binding");
    return parsed.toString();
  } catch {
    return url;
  }
}

function getSslConfig(url: string): false | { rejectUnauthorized: boolean } {
  const flag = (process.env.DATABASE_SSL || "").trim().toLowerCase();
  if (flag === "true" || flag === "1") return { rejectUnauthorized: true };
  if (flag === "no-verify") return { rejectUnauthorized: false };
  if (flag === "false" || flag === "0") return false;

  try {
    const { hostname } = new URL(url);
    const isLocal =
      hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
    const isInternal = !hostname.includes(".");
    return isLocal || isInternal ? false : { rejectUnauthorized: true };
  } catch {
    return false;
  }
}

const rawUrl = process.env.DATABASE_URL;
export const pool = new Pool({
  connectionString: getConnectionString(rawUrl),
  ssl: getSslConfig(rawUrl),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,
});

// Idle clients can disconnect when serverless Postgres (e.g. Neon) suspends.
pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err.message);
});

export const db = drizzle(pool, { schema });

export * from "./schema";
