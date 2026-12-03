import fs from "node:fs/promises";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

function getSql() {
  const url =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL;

  if (!url) {
    throw new Error("Missing DATABASE_URL or POSTGRES_URL.");
  }

  return neon(url);
}

function errorCode(error: unknown): string | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error
  ) {
    return String((error as { code?: unknown }).code ?? "");
  }

  return undefined;
}

let schemaPromise: Promise<void> | null = null;

async function ensureStoreTable() {
  if (!schemaPromise) {
    const sql = getSql();

    schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS miftah_json_store (
          store_key TEXT PRIMARY KEY,
          store_value JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })();
  }

  try {
    await schemaPromise;
  } catch (error) {
    schemaPromise = null;
    throw error;
  }
}

export async function readJsonStore<T>(
  storeKey: string,
  fallbackValue: T,
  legacyFileName?: string
): Promise<T> {
  await ensureStoreTable();

  const sql = getSql();

  let rows = await sql`
    SELECT store_value
    FROM miftah_json_store
    WHERE store_key = ${storeKey}
    LIMIT 1
  `;

  if (rows.length > 0) {
    return rows[0].store_value as T;
  }

  let initialValue = fallbackValue;

  if (legacyFileName) {
    const file = path.join(
      process.cwd(),
      "data",
      legacyFileName
    );

    try {
      const text = await fs.readFile(file, "utf8");
      initialValue = JSON.parse(text) as T;
    } catch (error) {
      if (errorCode(error) !== "ENOENT") {
        throw error;
      }
    }
  }

  const initialJson = JSON.stringify(initialValue);

  if (initialJson === undefined) {
    throw new Error(`Unable to serialize store: ${storeKey}`);
  }

  await sql`
    INSERT INTO miftah_json_store
      (store_key, store_value, updated_at)
    VALUES
      (${storeKey}, ${initialJson}::jsonb, NOW())
    ON CONFLICT (store_key) DO NOTHING
  `;

  rows = await sql`
    SELECT store_value
    FROM miftah_json_store
    WHERE store_key = ${storeKey}
    LIMIT 1
  `;

  if (rows.length === 0) {
    throw new Error(`Store was not initialized: ${storeKey}`);
  }

  return rows[0].store_value as T;
}

export async function writeJsonStore<T>(
  storeKey: string,
  value: T
): Promise<void> {
  await ensureStoreTable();

  const json = JSON.stringify(value);

  if (json === undefined) {
    throw new Error(`Unable to serialize store: ${storeKey}`);
  }

  const sql = getSql();

  await sql`
    INSERT INTO miftah_json_store
      (store_key, store_value, updated_at)
    VALUES
      (${storeKey}, ${json}::jsonb, NOW())
    ON CONFLICT (store_key)
    DO UPDATE SET
      store_value = EXCLUDED.store_value,
      updated_at = NOW()
  `;
}
