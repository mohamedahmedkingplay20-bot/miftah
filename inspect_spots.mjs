import fs from "node:fs";

const lines = fs.readFileSync("app/page.tsx", "utf8").split(/\r?\n/);
console.log("Total lines:", lines.length);

const terms = ["الأقسام الرئيسية", "king_play", "الكتب", "سهل", "تسجيل الخروج"];
for (const t of terms) {
  const idx = lines.findIndex((l) => l.includes(t));
  console.log(`\n=== [${t}] line: ${idx === -1 ? "NOT FOUND" : idx + 1} ===`);
  if (idx !== -1) {
    const start = Math.max(0, idx - 6);
    const end = Math.min(lines.length - 1, idx + 12);
    for (let j = start; j <= end; j++) {
      console.log(`${String(j + 1).padStart(4, "0")}: ${lines[j]}`);
    }
  }
}
