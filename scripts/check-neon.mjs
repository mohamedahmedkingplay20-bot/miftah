import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;

if (!url || url === "[SENSITIVE]") {
  console.error("Development DATABASE_URL is missing.");
  process.exit(1);
}

try {
  const sql = neon(url);
  const rows = await sql`
    SELECT current_database() AS db, now() AS server_time
  `;

  console.log("Neon connection OK");
  console.log("Database:", rows[0].db);
  console.log("Server time:", rows[0].server_time);
} catch (error) {
  console.error(
    "Neon connection failed:",
    error instanceof Error ? error.message : "Unknown error"
  );
  process.exit(1);
}
