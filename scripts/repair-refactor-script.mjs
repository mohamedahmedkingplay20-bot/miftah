import fs from "node:fs/promises";

const file = "scripts/refactor-storage.mjs";
let source = await fs.readFile(file, "utf8");

function replaceRegion(source, startMarker, endMarker, replacement) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);

  if (start < 0 || end < 0) {
    throw new Error(`Could not locate script section: ${startMarker}`);
  }

  return source.slice(0, start) + replacement + source.slice(end);
}

const removeFunction = [
  "function removeStorageFileConstant(text, name) {",
  "  const regex = new RegExp(",
  '    String.raw`const ${name}\\s*=\\s*path\\.(?:join|resolve)\\([\\s\\S]*?\\);\\r?\\n?`,',
  '    "g"',
  "  );",
  '  return replaceExactlyOnce(text, regex, "", `Remove ${name}`);',
  "}",
  ""
].join("\n");

source = replaceRegion(
  source,
  "function removeStorageFileConstant(text, name) {",
  "function cleanStorageImports(text) {",
  removeFunction
);

const sessionsFunction = [
  "function replaceSessionFunctions(text, type, key, legacyFile) {",
  "  const regex = new RegExp(",
  '    String.raw`async function readSessions\\(\\): Promise<${type}\\[\\]> \\{[\\s\\S]*?\\n\\}\\s*\\n\\s*async function writeSessions\\(sessions: ${type}\\[\\]\\) \\{[\\s\\S]*?\\n\\}`,',
  '    "g"',
  "  );",
  "  return replaceExactlyOnce(",
  "    text,",
  "    regex,",
  "    sessionBlock(type, key, legacyFile),",
  "    `Replace ${key} functions`",
  "  );",
  "}",
  ""
].join("\n");

source = replaceRegion(
  source,
  "function replaceSessionFunctions(text, type, key, legacyFile) {",
  "function replaceTokenFunctions(text) {",
  sessionsFunction
);

const libAnchor = 'let text = original.get("app/api/_lib.ts");';
const libStart = source.indexOf(libAnchor);

if (libStart < 0) {
  throw new Error("Could not locate the user storage section.");
}

const removalStart = source.indexOf("text = text.replace(", libStart);
const removalEnd = source.indexOf("text = replaceExactlyOnce(", removalStart);

if (removalStart < 0 || removalEnd < 0) {
  throw new Error("Could not locate the old users.json removal code.");
}

source =
  source.slice(0, removalStart) +
  'text = removeStorageFileConstant(text, "file");\n' +
  source.slice(removalEnd);

await fs.writeFile(file, source, "utf8");
console.log("Refactor script repaired.");
