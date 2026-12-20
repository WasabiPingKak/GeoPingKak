// 心得日期的顯示格式與錨點，頁面標題和日期導覽共用。

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

function weekdayOf(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

/** 2026/12/19（六）每日挑戰 */
export function noteTitle(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${y}/${m}/${d}（${weekdayOf(date)}）每日挑戰`;
}

/** 12/19（六） */
export function noteShortLabel(date: string): string {
  const [, m, d] = date.split("-").map(Number);
  return `${m}/${d}（${weekdayOf(date)}）`;
}

/** 每篇心得的錨點 id，網址加上 #note-2026-12-19 就會跳到那一篇 */
export function noteAnchorId(date: string): string {
  return `note-${date}`;
}

/** 2026-12 → 2026 年 12 月 */
export function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return `${y} 年 ${m} 月`;
}

/** 日期導覽點下去時通知對應的心得展開 */
export const JUMP_EVENT = "daily-notes:jump";

/** 月曆格子：前面補 null 讓 1 號落在正確的星期（星期日開頭） */
export function monthGrid(month: string): (number | null)[] {
  const [y, m] = month.split("-").map(Number);
  const firstWeekday = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
}

/** 2026-12 往前或往後 n 個月 */
export function shiftMonth(month: string, n: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

/** 跳到某一篇：通知它展開、捲過去，網址換成該篇的錨點方便分享 */
export function jumpToNote(date: string) {
  window.dispatchEvent(new CustomEvent(JUMP_EVENT, { detail: date }));
  const id = noteAnchorId(date);
  // 平滑捲過去。使用者在系統設定裡關閉動畫的話就直接跳
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}

/** YYYY-MM-DD 往前或往後 n 天 */
export function shiftDate(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** 以 reference 為最後一天，往前共 days 天內的日期（保留傳入順序） */
export function datesWithin(dates: string[], reference: string, days: number): string[] {
  const from = shiftDate(reference, -(days - 1));
  return dates.filter((d) => d >= from && d <= reference);
}
