// 把 daily-notes/YYYY-MM/YYYY-MM-DD.txt 的心得原文轉成結構化資料。
//
// 格式：每回合以「回合數. 國家」開頭（回合數要從 1 依序遞增），
// 回合內最後一個非空白行是分數，回合之間空幾行都可以。格式不對直接丟錯，讓測試和 build 擋下來。

export type DailyNoteRound = {
  country: string;
  score: number;
  body: string;
};

export type DailyNote = {
  /** 挑戰日期 YYYY-MM-DD */
  date: string;
  /** 成績圖網址（public 底下的路徑），沒有圖就是 undefined */
  image?: string;
  rounds: DailyNoteRound[];
};

const HEADER_RE = /^\s*(\d+)\s*[.．、]\s*(.+?)\s*$/;
const SCORE_RE = /^\d{1,4}$/;

// 草稿裡常見省略 https:// 的短網址，補上讓它也能變成街景畫面
function normalizeLine(line: string): string {
  const trimmed = line.trimEnd();
  return /^(maps\.app\.goo\.gl|goo\.gl\/maps)\//.test(trimmed.trim())
    ? `https://${trimmed.trim()}`
    : trimmed;
}

export function parseNoteText(text: string, label = "心得"): DailyNoteRound[] {
  const rounds: { country: string; lines: string[] }[] = [];
  for (const raw of text.replace(/\r\n/g, "\n").split("\n")) {
    const header = HEADER_RE.exec(raw);
    // 只有下一個回合數才算標題，避免內文剛好以「2. 」開頭被誤判
    if (header && Number(header[1]) === rounds.length + 1) {
      rounds.push({ country: header[2], lines: [] });
      continue;
    }
    if (rounds.length === 0) {
      if (raw.trim()) throw new Error(`${label}：第一回合標題之前不能有內容「${raw.trim()}」`);
      continue;
    }
    rounds[rounds.length - 1].lines.push(normalizeLine(raw));
  }
  if (rounds.length === 0) throw new Error(`${label}：找不到「1. 國家」這樣的回合標題`);

  return rounds.map(({ country, lines }, i) => {
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    const scoreLine = (lines.pop() ?? "").replace(/,/g, "").trim();
    if (!SCORE_RE.test(scoreLine) || Number(scoreLine) > 5000) {
      throw new Error(
        `${label}：第 ${i + 1} 回合最後一行要是 0 到 5000 的分數，目前是「${scoreLine}」`
      );
    }
    while (lines.length && !lines[0].trim()) lines.shift();
    return { country, score: Number(scoreLine), body: lines.join("\n") };
  });
}
