"use client";

import { clsx } from "clsx";
import { useEffect, useState } from "react";
import { groupByMonth, JUMP_EVENT, monthLabel, noteAnchorId, noteShortLabel } from "./noteDates";
import { useChallengeToday } from "./useChallengeToday";

type DateNavProps = {
  dates: string[];
  /** side：寬螢幕固定在內容右側；top：窄螢幕放在內容上方 */
  variant: "side" | "top";
};

function jumpTo(date: string) {
  window.dispatchEvent(new CustomEvent(JUMP_EVENT, { detail: date }));
}

// 目前畫面上方正在看的是哪一篇，側邊導覽用來標亮
function useActiveDate(dates: string[], enabled: boolean): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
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
  }, [dates, enabled]);
  return active;
}

// 點日期跳到那一篇並展開（當天的題目只跳過去，不自動展開）
export default function DateNav({ dates, variant }: DateNavProps) {
  const active = useActiveDate(dates, variant === "side");
  const today = useChallengeToday();
  if (dates.length === 0) return null;

  if (variant === "top") {
    return (
      <nav aria-label="依日期瀏覽" className="xl:hidden mb-8 space-y-3">
        {groupByMonth(dates).map((group) => (
          <div key={group.month} className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-zinc-400 mr-1">{monthLabel(group.month)}</span>
            {group.dates.map((date) => (
              <a
                key={date}
                href={`#${noteAnchorId(date)}`}
                onClick={() => jumpTo(date)}
                className={clsx(
                  "text-sm px-3 py-1 rounded-full border transition",
                  date === today
                    ? "bg-amber-950/60 border-amber-700 text-amber-200 hover:bg-amber-900/60"
                    : "bg-zinc-800 border-zinc-700 hover:bg-zinc-700"
                )}
              >
                {noteShortLabel(date)}
              </a>
            ))}
          </div>
        ))}
      </nav>
    );
  }

  // 外層佔住版面寬度，內層用 fixed 不設 left，會停在原本的水平位置並跟著畫面
  return (
    <aside className="hidden xl:block w-40 shrink-0">
      <nav
        aria-label="依日期瀏覽"
        className="fixed top-6 w-40 max-h-[calc(100vh-3rem)] overflow-y-auto sidebar-scroll"
      >
        {groupByMonth(dates).map((group) => (
          <div key={group.month} className="mb-4">
            <div className="text-sm text-zinc-400 mb-2 px-3">{monthLabel(group.month)}</div>
            <ul className="space-y-1 border-l border-zinc-700">
              {group.dates.map((date) => (
                <li key={date}>
                  <a
                    href={`#${noteAnchorId(date)}`}
                    onClick={() => jumpTo(date)}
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
        ))}
      </nav>
    </aside>
  );
}
