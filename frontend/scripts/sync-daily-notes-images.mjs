// 把 daily-notes/YYYY-MM/ 的成績圖複製到 public/daily-notes/YYYY-MM/，讓網頁可以顯示。
// 圖片只在 daily-notes/ 存一份，public/daily-notes/ 不進 git，每次 dev / build 前自動跑。
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const SRC = fileURLToPath(new URL("../../daily-notes", import.meta.url));
const DEST = fileURLToPath(new URL("../public/daily-notes", import.meta.url));
const IMAGE_RE = /^\d{4}-\d{2}-\d{2}\.(jpe?g|png|webp)$/i;

rmSync(DEST, { recursive: true, force: true });
let count = 0;
if (existsSync(SRC)) {
  for (const month of readdirSync(SRC)) {
    if (!/^\d{4}-\d{2}$/.test(month)) continue;
    for (const file of readdirSync(path.join(SRC, month))) {
      if (!IMAGE_RE.test(file)) continue;
      mkdirSync(path.join(DEST, month), { recursive: true });
      cpSync(path.join(SRC, month, file), path.join(DEST, month, file));
      count++;
    }
  }
}
console.log(`每日挑戰心得：複製了 ${count} 張成績圖到 public/daily-notes/`);
