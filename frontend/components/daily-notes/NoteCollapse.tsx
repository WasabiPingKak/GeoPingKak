"use client";

import { clsx } from "clsx";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { JUMP_EVENT, noteAnchorId } from "./noteDates";
import { decideDisplay } from "./spoiler";
import { useChallengeToday } from "./useChallengeToday";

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

const subscribeHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
const getHashSnapshot = () => window.location.hash;
const getServerHashSnapshot = () => "";

export default function NoteCollapse({
  date,
  allDates,
  title,
  total,
  preview,
  children,
}: NoteCollapseProps) {
  const today = useChallengeToday();
  // 讀者自己點開或收起之後，以讀者的選擇為準
  const [userOpen, setUserOpen] = useState<boolean | null>(null);

  const hash = useSyncExternalStore(subscribeHash, getHashSnapshot, getServerHashSnapshot);
  const anchorId = noteAnchorId(date);

  const display = today
    ? decideDisplay(allDates, today)[allDates.indexOf(date)]
    : "collapsed";
  // 網址帶著這篇的錨點（從分享連結進來）時直接展開，當天的題目除外
  const isTarget = hash === `#${anchorId}` && display !== "spoiler";
  const open = userOpen ?? (isTarget || display === "open");

  // 從日期導覽點過來時展開。同一個日期再點一次網址不會變，所以另外用事件通知
  useEffect(() => {
    const onJump = (e: Event) => {
      if ((e as CustomEvent<string>).detail === date && display !== "spoiler") setUserOpen(true);
    };
    window.addEventListener(JUMP_EVENT, onJump);
    return () => window.removeEventListener(JUMP_EVENT, onJump);
  }, [date, display]);

  return (
    <details
      id={anchorId}
      open={open}
      onToggle={(e) => {
        const nowOpen = e.currentTarget.open;
        if (nowOpen !== open) setUserOpen(nowOpen);
      }}
      className={clsx(
        "group scroll-mt-4 border rounded-lg shadow mb-6",
        // 今天的題目用不同底色，一眼就知道還在進行中
        display === "spoiler" ? "bg-amber-950/40 border-amber-800" : "bg-zinc-800 border-zinc-700"
      )}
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
