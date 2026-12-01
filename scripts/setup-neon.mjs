import { neon } from "@neondatabase/serverless";

const url =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL;

if (!url) {
  console.error("Database connection is missing.");
  process.exit(1);
}

try {
  const sql = neon(url);

  await sql`
    CREATE TABLE IF NOT EXISTS miftah_json_store (
      store_key TEXT PRIMARY KEY,
      store_value JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  const result = await sql`
    SELECT to_regclass('public.miftah_json_store') AS table_name
  `;

  if (!result[0]?.table_name) {
    throw new Error("Storage table was not found after creation.");
  }

  console.log("SUCCESS: Miftah storage table is ready.");
  console.log("Table:", result[0].table_name);
} catch (error) {
  console.error(
    "DATABASE SETUP FAILED:",
    error instanceof Error ? error.message : "Unknown error"
  );
  process.exit(1);
}
