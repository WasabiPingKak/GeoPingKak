"use client";

import { useSyncExternalStore } from "react";
import { challengeDateOf } from "./spoiler";

// 每分鐘檢查一次，台灣早上 8 點換日時不用重新整理頁面也會更新
const subscribe = (onChange: () => void) => {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
};
const getSnapshot = () => challengeDateOf(new Date());
// 伺服器端不知道讀者的「今天」是哪天，回傳 null 讓產生的 HTML 一律收合
const getServerSnapshot = () => null;

/** 目前正在進行的官方每日挑戰日期，伺服器端與 hydration 前為 null */
export function useChallengeToday(): string | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
