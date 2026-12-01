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
const key = `__miftah_test_${randomUUID()}`;
const marker = { ok: true, nonce: randomUUID() };

try {
  await writeJsonStore(key, marker);

  const result = await readJsonStore<typeof marker | null>(
    key,
    null
  );

  if (!result || result.nonce !== marker.nonce) {
    throw new Error("Saved value did not match the value read.");
  }

  console.log("PASS: Neon storage write/read succeeded.");
} catch (error) {
  console.error(
    "FAIL: Neon storage test failed:",
    error instanceof Error ? error.message : "Unknown error"
  );
  process.exitCode = 1;
} finally {
  try {
    await sql`
      DELETE FROM miftah_json_store
      WHERE store_key = ${key}
    `;
  } catch {
    console.error("Test cleanup failed; the temporary test row may remain.");
    process.exitCode = 1;
  }
}
