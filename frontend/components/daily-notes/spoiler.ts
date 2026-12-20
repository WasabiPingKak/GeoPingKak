// 決定每篇心得預設要展開還是收合。
//
// - 挑戰日期還沒過完的（今天或之後）一律收合並標示防雷，還沒玩的人不會被劇透
// - 其餘裡面最新的一篇直接展開
// - 更舊的全部收合
//
// 「今天」同時看台灣時間跟 UTC：GeoGuessr 官方每日挑戰的換日時間跟台灣不同，
// 兩邊只要有一邊還是當天就算還在進行中，寧可多藏幾小時。

export type NoteDisplay = "spoiler" | "open" | "collapsed";

export function todayKeys(now: Date): string[] {
  const taipei = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const utc = now.toISOString().slice(0, 10);
  return [taipei, utc];
}

/** dates 需由新到舊排序，today 為 todayKeys() 的結果 */
export function decideDisplay(dates: string[], today: string[]): NoteDisplay[] {
  const earliestToday = [...today].sort()[0];
  let openAssigned = false;
  return dates.map((date) => {
    if (date >= earliestToday) return "spoiler";
    if (!openAssigned) {
      openAssigned = true;
      return "open";
    }
    return "collapsed";
  });
}
