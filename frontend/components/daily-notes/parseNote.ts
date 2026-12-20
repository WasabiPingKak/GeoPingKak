// 把 daily-notes/YYYY-MM/YYYY-MM-DD.txt 的心得原文轉成結構化資料。
//
// 格式：
// - 第一回合標題之前的文字是開頭語（可省略）
// - 每回合以「回合數. 國家」開頭（回合數要從 1 依序遞增）
// - 回合內最後一個只有數字的行是分數，分數後面不能再有內文
// - 最後一回合分數後面的文字是結語（可省略）
// 回合之間空幾行都可以。格式不對直接丟錯，讓測試和 build 擋下來。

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
  /** 第一回合前的開頭語，沒有就是空字串 */
  intro: string;
  rounds: DailyNoteRound[];
  /** 最後一回合分數後的結語，沒有就是空字串 */
  outro: string;
};

export type ParsedNoteText = Pick<DailyNote, "intro" | "rounds" | "outro">;

const HEADER_RE = /^\s*(\d+)\s*[.．、]\s*(.+?)\s*$/;
const SCORE_RE = /^\d{1,4}$/;

// 草稿裡常見省略 https:// 的短網址，補上讓它也能變成街景畫面
function normalizeLine(line: string): string {
  const trimmed = line.trimEnd();
  return /^(maps\.app\.goo\.gl|goo\.gl\/maps)\//.test(trimmed.trim())
    ? `https://${trimmed.trim()}`
    : trimmed;
}

// 去掉頭尾的空白行後接回一段文字
function joinTrimmed(lines: string[]): string {
  let start = 0;
  let end = lines.length;
  while (start < end && !lines[start].trim()) start++;
  while (end > start && !lines[end - 1].trim()) end--;
  return lines.slice(start, end).join("\n");
}

function scoreOf(line: string): number | null {
  const s = line.replace(/,/g, "").trim();
  return SCORE_RE.test(s) && Number(s) <= 5000 ? Number(s) : null;
}

export function parseNoteText(text: string, label = "心得"): ParsedNoteText {
  const introLines: string[] = [];
  const rounds: { country: string; lines: string[] }[] = [];
  for (const raw of text.replace(/\r\n/g, "\n").split("\n")) {
    const header = HEADER_RE.exec(raw);
    // 只有下一個回合數才算標題，避免內文剛好以「2. 」開頭被誤判
    if (header && Number(header[1]) === rounds.length + 1) {
      rounds.push({ country: header[2], lines: [] });
      continue;
    }
    const line = normalizeLine(raw);
    if (rounds.length === 0) introLines.push(line);
    else rounds[rounds.length - 1].lines.push(line);
  }
  if (rounds.length === 0) throw new Error(`${label}：找不到「1. 國家」這樣的回合標題`);

  let outro = "";
  const parsed = rounds.map(({ country, lines }, i) => {
    const isLast = i === rounds.length - 1;
    let scoreIndex = -1;
    for (let j = lines.length - 1; j >= 0; j--) {
      if (scoreOf(lines[j]) !== null) {
        scoreIndex = j;
        break;
      }
    }
    const after = joinTrimmed(lines.slice(scoreIndex + 1));
    if (scoreIndex < 0 || (!isLast && after)) {
      const last = after.split("\n").pop() ?? "";
      throw new Error(
        `${label}：第 ${i + 1} 回合最後一行要是 0 到 5000 的分數，目前是「${last}」`
      );
    }
    if (isLast) outro = after;
    return {
      country,
      score: scoreOf(lines[scoreIndex]) as number,
      body: joinTrimmed(lines.slice(0, scoreIndex)),
    };
  });

  return { intro: joinTrimmed(introLines), rounds: parsed, outro };
}
