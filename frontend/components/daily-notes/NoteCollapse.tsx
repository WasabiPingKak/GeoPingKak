"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { decideDisplay, todayKeys } from "./spoiler";

type NoteCollapseProps = {
  /** 這篇的挑戰日期 */
  date: string;
  /** 所有心得的日期（由新到舊），用來判斷哪一篇是最新的 */
  allDates: string[];
  title: string;
  total: number;
  /** 收合時也顯示的內容（成績圖） */
  preview?: ReactNode;
  children: ReactNode;
};

const noopSubscribe = () => () => {};
// 回傳字串讓 React 能比對快照是否相同（陣列每次都是新的參照）
const getTodaySnapshot = () => todayKeys(new Date()).join(",");
// 伺服器端不知道讀者的「今天」是哪天，產生的 HTML 一律收合最保險
const getServerSnapshot = () => null;

export default function NoteCollapse({
  date,
  allDates,
  title,
  total,
  preview,
  children,
}: NoteCollapseProps) {
  const today = useSyncExternalStore(noopSubscribe, getTodaySnapshot, getServerSnapshot);
  // 讀者自己點開或收起之後，以讀者的選擇為準
  const [userOpen, setUserOpen] = useState<boolean | null>(null);

  const display = today
    ? decideDisplay(allDates, today.split(","))[allDates.indexOf(date)]
    : "collapsed";
  const open = userOpen ?? display === "open";

  return (
    <details
      open={open}
      onToggle={(e) => {
        const nowOpen = e.currentTarget.open;
        if (nowOpen !== open) setUserOpen(nowOpen);
      }}
      className="group bg-zinc-800 border border-zinc-700 rounded-lg shadow mb-6"
    >
      {/* 整個 summary（圖片、標題）都可以點來展開或收合 */}
      <summary className="cursor-pointer select-none list-none p-5">
        {preview && <div className="mb-4">{preview}</div>}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-zinc-400 transition-transform group-open:rotate-90">▶</span>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <span className="text-zinc-300">
            總分 <span className="font-bold text-white">{total.toLocaleString()}</span>
          </span>
          {display === "spoiler" && (
            <span
              className={
                "text-xs px-2 py-1 rounded bg-amber-900/60 border border-amber-700 text-amber-300"
              }
            >
              今天的題目，還沒玩的話先別打開
            </span>
          )}
        </div>
        {!open && <p className="mt-3 text-sm text-zinc-400">點一下展開每一回合的心得</p>}
      </summary>
      <div className="px-5 pb-5">{children}</div>
    </details>
  );
}
