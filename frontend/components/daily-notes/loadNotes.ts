// build 時讀 repo 根目錄 daily-notes/ 底下各月份資料夾的心得，只在伺服器端使用。
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseNoteText, type DailyNote } from "./parseNote";

// next build / vitest 都在 frontend/ 底下執行
export const NOTES_DIR = path.join(process.cwd(), "..", "daily-notes");

const MONTH_RE = /^\d{4}-\d{2}$/;
const NOTE_RE = /^(\d{4}-\d{2}-\d{2})\.txt$/;
const IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp"];

/** 由新到舊排序 */
export function loadDailyNotes(dir = NOTES_DIR): DailyNote[] {
  if (!existsSync(dir)) return [];
  const notes: DailyNote[] = [];
  for (const month of readdirSync(dir)) {
    if (!MONTH_RE.test(month)) continue;
    const files = readdirSync(path.join(dir, month));
    for (const file of files) {
      const match = NOTE_RE.exec(file);
      if (!match) continue;
      const date = match[1];
      if (!date.startsWith(month)) {
        throw new Error(`daily-notes/${month}/${file}：日期跟所在的月份資料夾不同`);
      }
      const text = readFileSync(path.join(dir, month, file), "utf8");
      const imageFile = IMAGE_EXTS.map((ext) => date + ext).find((f) => files.includes(f));
      notes.push({
        date,
        image: imageFile && `/daily-notes/${month}/${imageFile}`,
        rounds: parseNoteText(text, `daily-notes/${month}/${file}`),
      });
    }
  }
  return notes.sort((a, b) => b.date.localeCompare(a.date));
}
