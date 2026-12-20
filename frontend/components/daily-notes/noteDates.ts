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

/** 依月份分組，保留傳入的順序（新到舊） */
export function groupByMonth(dates: string[]): { month: string; dates: string[] }[] {
  const groups: { month: string; dates: string[] }[] = [];
  for (const date of dates) {
    const month = date.slice(0, 7);
    const last = groups[groups.length - 1];
    if (last?.month === month) last.dates.push(date);
    else groups.push({ month, dates: [date] });
  }
  return groups;
}

/** 2026-12 → 2026 年 12 月 */
export function monthLabel(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return `${y} 年 ${m} 月`;
}

/** 日期導覽點下去時通知對應的心得展開 */
export const JUMP_EVENT = "daily-notes:jump";
