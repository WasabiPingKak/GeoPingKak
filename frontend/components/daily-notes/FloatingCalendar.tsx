"use client";

import { useEffect, useState } from "react";
import MonthCalendar from "./MonthCalendar";
import { jumpToNote } from "./noteDates";

// 窄螢幕用的日期導覽：右下角的月曆按鈕，點開從下方出現月曆，點有心得的日子跳過去
export default function FloatingCalendar({ dates }: { dates: string[] }) {
  const [open, setOpen] = useState(false);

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
            <MonthCalendar dates={dates} onPick={pick} />

            <p className="mt-4 text-xs text-zinc-400">
              亮起來的日子有心得，點一下就會跳過去
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
