import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const root = process.cwd();

const backupTargets = [
  "app/api/_lib.ts",
  "app/api/study/session/route.ts",
  "app/api/gaming/challenge/route.ts",
  "app/api/exams/route.ts",
  "app/api/auth/forgot-password/route.ts",
  "app/api/auth/reset-password/route.ts",
];

function replaceExactlyOnce(text, regex, replacement, label) {
  const count = [...text.matchAll(regex)].length;

  if (count !== 1) {
    throw new Error(
      `${label}: expected one match, found ${count}. No source files were written.`
    );
  }

  return text.replace(regex, replacement);
}

function removeStorageFileConstant(text, name) {
  const regex = new RegExp(
    String.raw`const ${name}\s*=\s*path\.(?:join|resolve)\([\s\S]*?\);\r?\n?`,
    "g"
  );
  return replaceExactlyOnce(text, regex, "", `Remove ${name}`);
}
function cleanStorageImports(text) {
  if (!/\bfs\./.test(text)) {
    text = text.replace(
      /^import fs from "node:fs\/promises";\r?\n/m,
      ""
    );
  }

  if (!/\bpath\./.test(text)) {
    text = text.replace(
      /^import path from "node:path";\r?\n/m,
      ""
    );
  }

  const randomImport =
    /^import \{ randomUUID \} from "node:crypto";\r?\n/m;

  if (randomImport.test(text)) {
    const withoutImport = text.replace(randomImport, "");

    if (!/\brandomUUID\b/.test(withoutImport)) {
      text = withoutImport;
    }
  }

  return text;
}

function sessionBlock(type, key, legacyFile) {
  return `async function readSessions(): Promise<${type}[]> {
  return readJsonStore<${type}[]>(
    "${key}",
    [],
    "${legacyFile}"
  );
}

async function writeSessions(sessions: ${type}[]) {
  await writeJsonStore("${key}", sessions);
}`;
}

function replaceSessionFunctions(text, type, key, legacyFile) {
  const regex = new RegExp(
    String.raw`async function readSessions\(\): Promise<${type}\[\]> \{[\s\S]*?\n\}\s*\n\s*async function writeSessions\(sessions: ${type}\[\]\) \{[\s\S]*?\n\}`,
    "g"
  );
  return replaceExactlyOnce(
    text,
    regex,
    sessionBlock(type, key, legacyFile),
    `Replace ${key} functions`
  );
}
function replaceTokenFunctions(text) {
  const regex =
    /async function readTokens\(\)(?:\s*:\s*Promise<ResetToken\[\]>)?\s*\{[\s\S]*?\n\}\s*\n\s*async function writeTokens\([\s\S]*?\n\}/g;

  const replacement = `async function readTokens(): Promise<ResetToken[]> {
  return readJsonStore<ResetToken[]>(
    "reset-tokens",
    [],
    "reset-tokens.json"
  );
}

async function writeTokens(tokens: ResetToken[]) {
  await writeJsonStore("reset-tokens", tokens);
}`;

  return replaceExactlyOnce(
    text,
    regex,
    replacement,
    "Replace reset token functions"
  );
}

const original = new Map();
const updated = new Map();

for (const relative of backupTargets) {
  original.set(
    relative,
    await fs.readFile(path.join(root, relative), "utf8")
  );
}

let text = original.get("app/api/_lib.ts");
text = removeStorageFileConstant(text, "file");
text = replaceExactlyOnce(
  text,
  /export async function readUsers\(\): Promise<User\[\]> \{[\s\S]*?\n\}\s*\n\s*export async function writeUsers\(users: User\[\]\) \{[\s\S]*?\n\}\s*\n\s*export function publicUser/g,
  `export async function readUsers(): Promise<User[]> {
  return readJsonStore<User[]>("users", [], "users.json");
}

export async function writeUsers(users: User[]) {
  await writeJsonStore("users", users);
}

export function publicUser`,
  "Replace user storage functions"
);
text = text.replace(
  /^import fs from "node:fs\/promises";\r?\n/m,
  ""
).replace(
  /^import path from "node:path";\r?\n/m,
  ""
);
text = `import { readJsonStore, writeJsonStore } from "./_storage";\n${text}`;
updated.set("app/api/_lib.ts", text);

const sessionFiles = [
  {
    file: "app/api/study/session/route.ts",
    type: "StudySession",
    key: "study-sessions",
    legacy: "study-sessions.json",
    constant: "SESSION_FILE",
  },
  {
    file: "app/api/gaming/challenge/route.ts",
    type: "ChallengeSession",
    key: "gaming-sessions",
    legacy: "gaming-sessions.json",
    constant: "SESSION_FILE",
  },
  {
    file: "app/api/exams/route.ts",
    type: "ExamSession",
    key: "exam-sessions",
    legacy: "exam-sessions.json",
    constant: "SESSIONS_FILE",
  },
];

for (const item of sessionFiles) {
  text = original.get(item.file);

  text = removeStorageFileConstant(text, item.constant);
  text = replaceSessionFunctions(
    text,
    item.type,
    item.key,
    item.legacy
  );

  text = cleanStorageImports(text);
  text = `import { readJsonStore, writeJsonStore } from "@/app/api/_storage";\n${text}`;

  updated.set(item.file, text);
}

for (const relative of [
  "app/api/auth/forgot-password/route.ts",
  "app/api/auth/reset-password/route.ts",
]) {
  text = original.get(relative);
  text = removeStorageFileConstant(text, "file");
  text = replaceTokenFunctions(text);
  text = cleanStorageImports(text);
  text = `import { readJsonStore, writeJsonStore } from "@/app/api/_storage";\n${text}`;

  updated.set(relative, text);
}

const storagePath = path.join(root, "app/api/_storage.ts");

if (!(await fs.stat(storagePath).catch(() => null))) {
  throw new Error("Missing app/api/_storage.ts. Create it before running this script.");
}

const backupRoot = path.join(
  os.tmpdir(),
  `miftah-storage-backup-${Date.now()}`
);

for (const relative of backupTargets) {
  const destination = path.join(backupRoot, relative);

  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.copyFile(path.join(root, relative), destination);
}

for (const relative of backupTargets) {
  await fs.writeFile(
    path.join(root, relative),
    updated.get(relative),
    "utf8"
  );
}

console.log("Storage refactor applied.");
console.log("Backup folder:", backupRoot);
console.log("Changed files:", [...updated.keys()].join(", "));
