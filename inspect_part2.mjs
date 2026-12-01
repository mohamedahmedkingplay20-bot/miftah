import fs from "node:fs";

const lines = fs.readFileSync("app/page.tsx", "utf8").split(/\r?\n/);

console.log("=== Home view end (810..920) ===");
for (let i = 809; i < Math.min(lines.length, 920); i++) {
  console.log(`${String(i + 1).padStart(4, "0")}: ${lines[i]}`);
}

console.log("\n=== Search for menu dropdown JSX ===");
for (let i = 0; i < lines.length; i++) {
  if (/menuOpen\s*&&|onClick=\{\(\)\s*=>\s*setMenuOpen|Level\s*3|230\s*XP|Premium/i.test(lines[i])) {
    console.log(`--- Match at ${i + 1} ---`);
    for (let j = Math.max(0, i - 5); j < Math.min(lines.length, i + 35); j++) {
      console.log(`${String(j + 1).padStart(4, "0")}: ${lines[j]}`);
    }
  }
}

console.log("\n=== Search for books view ===");
for (let i = 0; i < lines.length; i++) {
  if (/view\s*===\s*["']books["']|setView\(["']books["']\)/.test(lines[i])) {
    console.log(`--- Books match at ${i + 1} ---`);
    for (let j = Math.max(0, i - 3); j < Math.min(lines.length, i + 45); j++) {
      console.log(`${String(j + 1).padStart(4, "0")}: ${lines[j]}`);
    }
  }
}