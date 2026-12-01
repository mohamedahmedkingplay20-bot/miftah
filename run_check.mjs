import fs from "node:fs";

const code = fs.readFileSync("app/page.tsx", "utf8");
const lines = code.split(/\r?\n/);

console.log("=== Main Sections (720..825) ===");
for (let i = 719; i < Math.min(lines.length, 825); i++) {
  console.log(`${String(i + 1).padStart(4, "0")}: ${lines[i]}`);
}

const menuIdx = lines.findIndex((l) => l.includes("setMenuOpen"));
console.log("\n=== menuOpen around line:", menuIdx + 1, "===");
if (menuIdx !== -1) {
  for (let i = Math.max(0, menuIdx - 5); i < Math.min(lines.length, menuIdx + 65); i++) {
    console.log(`${String(i + 1).padStart(4, "0")}: ${lines[i]}`);
  }
}

console.log("\n=== app/api/exams/route.ts ===");
const examLines = fs.readFileSync("app/api/exams/route.ts", "utf8").split(/\r?\n/);
for (let i = 0; i < examLines.length; i++) {
  console.log(`${String(i + 1).padStart(4, "0")}: ${examLines[i]}`);
}