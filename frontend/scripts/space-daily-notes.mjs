// 把 daily-notes/ 各月份心得裡中文與英數字之間補上半形空白，直接改寫原檔。
//
//   node scripts/space-daily-notes.mjs
//
// 規則見 scripts/lib/cjk-spacing.mjs。npm test 會檢查每一篇都已經補好。
import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { spaceCjkText } from "./lib/cjk-spacing.mjs";

const NOTES_DIR = fileURLToPath(new URL("../../daily-notes", import.meta.url));

let changed = 0;
for (const month of await readdir(NOTES_DIR)) {
  if (!/^\d{4}-\d{2}$/.test(month)) continue;
  const dir = path.join(NOTES_DIR, month);
  for (const file of await readdir(dir)) {
    if (!file.endsWith(".txt")) continue;
    const full = path.join(dir, file);
    const before = await readFile(full, "utf8");
    const after = spaceCjkText(before);
    if (after === before) continue;
    await writeFile(full, after, "utf8");
    changed++;
    console.log(`✔ ${month}/${file}`);
  }
}
console.log(`共補了 ${changed} 篇`);
