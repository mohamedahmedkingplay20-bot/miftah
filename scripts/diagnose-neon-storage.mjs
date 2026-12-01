import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import {
  readJsonStore,
  writeJsonStore
} from "../app/api/_storage.ts";

const url =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL;

if (!url) {
  console.error("Development database URL is missing.");
  process.exit(1);
}

const sql = neon(url);
const directKey = `__miftah_diag_direct_${randomUUID()}`;
const helperKey = `__miftah_diag_helper_${randomUUID()}`;
const marker = { ok: true, nonce: randomUUID() };

async function check(label, action) {
  try {
    const result = await action();
    console.log(`${label}:`, JSON.stringify(result));
  } catch (error) {
    console.error(
      `${label} FAILED:`,
      error instanceof Error ? error.message : "Unknown error"
    );
  }
}

try {
  await check("1. Direct database write/read", async () => {
    await sql`
      INSERT INTO miftah_json_store
        (store_key, store_value, updated_at)
      VALUES
        (${directKey}, ${JSON.stringify(marker)}::jsonb, NOW())
    `;

    const rows = await sql`
      SELECT store_value, jsonb_typeof(store_value) AS value_type
      FROM miftah_json_store
      WHERE store_key = ${directKey}
    `;

    return {
      found: rows.length > 0,
      value: rows[0]?.store_value ?? null,
      valueType: rows[0]?.value_type ?? null,
      matches: rows[0]?.store_value?.nonce === marker.nonce
    };
  });

  await check("2. Storage helper read", async () => {
    const value = await readJsonStore(directKey, null);

    return {
      value,
      matches: value?.nonce === marker.nonce
    };
  });

  await check("3. Storage helper write", async () => {
    await writeJsonStore(helperKey, marker);

    const rows = await sql`
      SELECT store_value
      FROM miftah_json_store
      WHERE store_key = ${helperKey}
    `;

    return {
      found: rows.length > 0,
      value: rows[0]?.store_value ?? null,
      matches: rows[0]?.store_value?.nonce === marker.nonce
    };
  });
} finally {
  try {
    await sql`
      DELETE FROM miftah_json_store
      WHERE store_key IN (${directKey}, ${helperKey})
    `;
    console.log("Diagnostic cleanup completed.");
  } catch {
    console.error("Diagnostic cleanup failed; temporary test rows may remain.");
  }
}
