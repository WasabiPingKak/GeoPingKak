"use client";

import { clsx } from "clsx";
import { useEffect, useState } from "react";
import MonthCalendar from "./MonthCalendar";
import { datesWithin, jumpToNote, noteAnchorId, noteShortLabel } from "./noteDates";
import { useChallengeToday } from "./useChallengeToday";

// 目前畫面上方正在看的是哪一篇，側邊導覽用來標亮
function useActiveDate(dates: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const date = entry.target.id.replace(/^note-/, "");
          if (entry.isIntersecting) visible.add(date);
          else visible.delete(date);
        }
        // dates 由新到舊，取畫面中最上面那篇
        setActive(dates.find((d) => visible.has(d)) ?? null);
      },
      // 只看畫面上半部，捲到一半就換成下一篇
      { rootMargin: "0px 0px -50% 0px" }
    );
    for (const date of dates) {
      const el = document.getElementById(noteAnchorId(date));
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [dates]);
  return active;
}

// 寬螢幕的日期導覽，固定在內容右側：上面是月曆，下面列出最近一週的心得。
// 點日期跳到那一篇並展開（當天的題目只跳過去，不自動展開）。窄螢幕改用 FloatingCalendar
export default function DateNav({ dates }: { dates: string[] }) {
  const active = useActiveDate(dates);
  const today = useChallengeToday();
  if (dates.length === 0) return null;
  // 伺服器端還不知道今天是哪天，先以最新一篇為準
  const recent = datesWithin(dates, today ?? dates[0], 7);

  // 外層佔住版面寬度，內層用 fixed 不設 left，會停在原本的水平位置並跟著畫面
  return (
    <aside className="hidden xl:block w-56 shrink-0">
      <nav
        aria-label="依日期瀏覽"
        className="fixed top-6 w-56 max-h-[calc(100vh-3rem)] overflow-y-auto sidebar-scroll"
      >
        <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 mb-5">
          <MonthCalendar dates={dates} onPick={jumpToNote} compact />
        </div>
        {recent.length > 0 && (
          <div>
            <div className="text-sm text-zinc-400 mb-2 px-3">最近一週</div>
            <ul className="space-y-1 border-l border-zinc-700">
              {recent.map((date) => (
                <li key={date}>
                  <a
                    href={`#${noteAnchorId(date)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      jumpToNote(date);
                    }}
                    className={clsx(
                      "block -ml-px pl-3 py-1 text-sm border-l-2 rounded-r transition",
                      date === active ? "border-green-500 font-semibold" : "border-transparent",
                      // 今天的題目用不同底色，跟卡片一致
                      date === today
                        ? "bg-amber-950/60 text-amber-200"
                        : date === active
                          ? "text-white"
                          : "text-zinc-400 hover:text-white"
                    )}
                  >
                    {noteShortLabel(date)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>
    </aside>
  );
}
