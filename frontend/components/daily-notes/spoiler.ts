// 決定每篇心得預設要展開還是收合。
//
// - 挑戰日期還沒過完的（今天或之後）一律收合並標示防雷，還沒玩的人不會被劇透
// - 其餘裡面最新的一篇直接展開
// - 更舊的全部收合
//
// GeoGuessr 官方每日挑戰在 UTC 午夜（台灣早上 8 點）換新題目，
// 所以「今天的題目」看 UTC 日期，台灣凌晨到早上 8 點之間還算前一天。

export type NoteDisplay = "spoiler" | "open" | "collapsed";

/** 現在正在進行的官方每日挑戰日期（YYYY-MM-DD，UTC） */
export function challengeDateOf(now: Date): string {
  return now.toISOString().slice(0, 10);
}

/** dates 需由新到舊排序，today 為 challengeDateOf() 的結果 */
export function decideDisplay(dates: string[], today: string): NoteDisplay[] {
  let openAssigned = false;
  return dates.map((date) => {
    if (date >= today) return "spoiler";
    if (!openAssigned) {
      openAssigned = true;
      return "open";
    }
    return "collapsed";
  });
}
