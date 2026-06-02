import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const databaseUrl = process.env.SUPABASE_DB_URL;

if (!databaseUrl) {
  throw new Error("Missing SUPABASE_DB_URL or DATABASE_URL in environment");
}

const queryClient = postgres(databaseUrl, {
  ssl: "require",
});

export const db = drizzle(queryClient);
