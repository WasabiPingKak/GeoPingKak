"use client";

import { groupByMonth, JUMP_EVENT, monthLabel, noteAnchorId, noteShortLabel } from "./noteDates";

// 頁面上方的日期導覽：點日期跳到那一篇並展開（當天的題目只跳過去，不自動展開）
export default function DateNav({ dates }: { dates: string[] }) {
  if (dates.length === 0) return null;
  return (
    <nav aria-label="依日期瀏覽" className="mb-8 space-y-3">
      {groupByMonth(dates).map((group) => (
        <div key={group.month} className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-zinc-400 mr-1">{monthLabel(group.month)}</span>
          {group.dates.map((date) => (
            <a
              key={date}
              href={`#${noteAnchorId(date)}`}
              onClick={() => window.dispatchEvent(new CustomEvent(JUMP_EVENT, { detail: date }))}
              className={
                "text-sm px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 " +
                "hover:bg-zinc-700 transition"
              }
            >
              {noteShortLabel(date)}
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
}
