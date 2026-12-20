"use client";

import { clsx } from "clsx";
import { useEffect, useState } from "react";
import { jumpToNote, monthGrid, monthLabel, shiftMonth } from "./noteDates";
import { useChallengeToday } from "./useChallengeToday";

const WEEKDAY_HEADERS = ["日", "一", "二", "三", "四", "五", "六"];

// 窄螢幕用的日期導覽：右下角的月曆按鈕，點開從下方出現月曆，點有心得的日子跳過去
export default function FloatingCalendar({ dates }: { dates: string[] }) {
  const [open, setOpen] = useState(false);
  // 預設顯示最新一篇所在的月份
  const newestMonth = dates[0]?.slice(0, 7) ?? "";
  const oldestMonth = dates[dates.length - 1]?.slice(0, 7) ?? "";
  const [month, setMonth] = useState(newestMonth);
  const today = useChallengeToday();
  const noteDates = new Set(dates);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (dates.length === 0) return null;

  const pick = (date: string) => {
    setOpen(false);
    jumpToNote(date);
  };

  return (
    <div className="xl:hidden">
      {/* 疊在「回到頂部」按鈕上方 */}
      <button
        onClick={() => setOpen(true)}
        className={
          "fixed bottom-20 right-5 z-50 w-12 h-12 rounded-full bg-green-800 " +
          "hover:bg-green-700 text-white shadow-lg flex items-center justify-center"
        }
        aria-label="依日期瀏覽"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path strokeLinecap="round" d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      </button>

      {open && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="依日期瀏覽">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div
            className={
              "absolute inset-x-0 bottom-0 mx-auto max-w-md bg-zinc-800 border-t " +
              "border-zinc-700 rounded-t-2xl p-5 pb-8 shadow-2xl"
            }
          >
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => setMonth(shiftMonth(month, -1))}
                disabled={month <= oldestMonth}
                className="w-10 h-10 rounded-full hover:bg-zinc-700 disabled:opacity-30"
                aria-label="上個月"
              >
                ◀
              </button>
              <span className="font-semibold">{monthLabel(month)}</span>
              <button
                onClick={() => setMonth(shiftMonth(month, 1))}
                disabled={month >= newestMonth}
                className="w-10 h-10 rounded-full hover:bg-zinc-700 disabled:opacity-30"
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
                    onClick={() => pick(date)}
                    disabled={!hasNote}
                    className={clsx(
                      "h-10 rounded-lg text-sm",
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

            <p className="mt-4 text-xs text-zinc-400">
              亮起來的日子有心得，點一下就會跳過去
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
