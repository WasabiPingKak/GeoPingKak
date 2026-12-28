import { isMapsUrlLine } from "./streetView";

export type NoteBlock =
  | { kind: "text"; text: string }
  | { kind: "map"; url: string }
  | { kind: "table"; rows: string[][] };

// 連續的文字行合成一段，自成一行的地圖網址拆成獨立區塊，
// 用 Tab 分隔的連續幾行合成一個表格，讓每一欄對齊
export function toNoteBlocks(body: string): NoteBlock[] {
  const blocks: NoteBlock[] = [];
  for (const line of body.split("\n")) {
    const last = blocks[blocks.length - 1];
    if (isMapsUrlLine(line)) {
      blocks.push({ kind: "map", url: line.trim() });
    } else if (line.trim().includes("\t")) {
      const row = line.trim().split(/\t+/).map((cell) => cell.trim());
      if (last?.kind === "table") last.rows.push(row);
      else blocks.push({ kind: "table", rows: [row] });
    } else if (last?.kind === "text") {
      last.text += `\n${line}`;
    } else {
      blocks.push({ kind: "text", text: line });
    }
  }
  return blocks;
}
