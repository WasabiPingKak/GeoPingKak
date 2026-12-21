// 中文與英數字之間補半形空白，例如「看到R334公路」→「看到 R334 公路」。
// 給 scripts/space-daily-notes.mjs 改檔、單元測試檢查心得共用。
//
// 「非中文字」指拉丁字母（含 Ç、Ž、Ų 這類變音字母）、希臘字母、西里爾字母、數字，
// 另外左右括號與 % 也算，所以「烏斯懷亞(Ushuaia)」會變「烏斯懷亞 (Ushuaia)」。
// 中文標點（，「」（）等全形符號）與 ? ! , . : 這類半形標點不補空白。

// 中日文字（不含全形標點）
const CJK = "\\u2e80-\\u2eff\\u2f00-\\u2fdf\\u3040-\\u309f\\u30a0-\\u30ff\\u3100-\\u312f" +
  "\\u3200-\\u32ff\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff";
const WORD = "A-Za-z0-9\\u00c0-\\u024f\\u0370-\\u03ff\\u0400-\\u04ff";

const CJK_THEN_WORD = new RegExp(`([${CJK}])([${WORD}(])`, "g");
const WORD_THEN_CJK = new RegExp(`([${WORD})%])([${CJK}])`, "g");

// 網址內部不動，只在網址前後緊貼中文時補空白。網址遇到中文或全形標點就算結束
const URL_RE = new RegExp(`(https?:\\/\\/[^\\s${CJK}\\u3000-\\u303f\\uff00-\\uffef]+)`);
const ENDS_CJK = new RegExp(`[${CJK}]$`);
const STARTS_CJK = new RegExp(`^[${CJK}]`);

/** @param {string} segment */
function spaceSegment(segment) {
  return segment.replace(CJK_THEN_WORD, "$1 $2").replace(WORD_THEN_CJK, "$1 $2");
}

/**
 * 在一行文字裡中文與英數字相鄰處補上空白
 * @param {string} line
 * @returns {string}
 */
export function spaceCjkLine(line) {
  // split 帶括號群組：偶數位置是一般文字，奇數位置是網址
  const parts = line.split(URL_RE);
  return parts
    .map((part, i) => {
      if (i % 2 === 0) return spaceSegment(part);
      const before = ENDS_CJK.test(parts[i - 1]) ? " " : "";
      const after = STARTS_CJK.test(parts[i + 1] ?? "") ? " " : "";
      return before + part + after;
    })
    .join("");
}

/**
 * 整篇文字逐行補空白
 * @param {string} text
 * @returns {string}
 */
export function spaceCjkText(text) {
  return text.split("\n").map(spaceCjkLine).join("\n");
}
