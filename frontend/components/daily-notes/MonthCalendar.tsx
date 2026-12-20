"use client";

import { clsx } from "clsx";
import { useState } from "react";
import { monthGrid, monthLabel, shiftMonth } from "./noteDates";
import { useChallengeToday } from "./useChallengeToday";

const WEEKDAY_HEADERS = ["日", "一", "二", "三", "四", "五", "六"];

type MonthCalendarProps = {
  /** 有心得的日期（由新到舊） */
  dates: string[];
  onPick: (date: string) => void;
  /** 電腦版側欄用的小尺寸 */
  compact?: boolean;
};

// 月曆：有心得的日子可以點，今天用琥珀色標出來。手機浮動面板與電腦側欄共用
export default function MonthCalendar({ dates, onPick, compact = false }: MonthCalendarProps) {
  // 預設顯示最新一篇所在的月份
  const newestMonth = dates[0]?.slice(0, 7) ?? "";
  const oldestMonth = dates[dates.length - 1]?.slice(0, 7) ?? "";
  const [month, setMonth] = useState(newestMonth);
  const today = useChallengeToday();
  const noteDates = new Set(dates);

  const arrow = compact ? "w-7 h-7 text-xs" : "w-10 h-10";

  return (
    <div>
      <div className={clsx("flex items-center justify-between", compact ? "mb-2" : "mb-4")}>
        <button
          onClick={() => setMonth(shiftMonth(month, -1))}
          disabled={month <= oldestMonth}
          className={clsx(arrow, "rounded-full hover:bg-zinc-700 disabled:opacity-30")}
          aria-label="上個月"
        >
          ◀
        </button>
        <span className={clsx("font-semibold", compact && "text-sm")}>{monthLabel(month)}</span>
        <button
          onClick={() => setMonth(shiftMonth(month, 1))}
          disabled={month >= newestMonth}
          className={clsx(arrow, "rounded-full hover:bg-zinc-700 disabled:opacity-30")}
          aria-label="下個月"
        >
          ▶
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_HEADERS.map((w) => (
          <div key={w} className="text-xs text-zinc-500 pb-1">
            {w}
          </div>
        ))}
        {monthGrid(month).map((day, i) => {
          if (day === null) return <div key={`blank-${i}`} />;
          const date = `${month}-${String(day).padStart(2, "0")}`;
          const hasNote = noteDates.has(date);
          return (
            <button
              key={date}
              onClick={() => onPick(date)}
              disabled={!hasNote}
              className={clsx(
                "rounded-md",
                compact ? "h-7 text-xs" : "h-10 text-sm rounded-lg",
                date === today && "ring-1 ring-amber-600",
                hasNote
                  ? date === today
                    ? "bg-amber-900/70 text-amber-100 font-semibold"
                    : "bg-zinc-700 text-white font-semibold hover:bg-zinc-600"
                  : "text-zinc-600"
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
