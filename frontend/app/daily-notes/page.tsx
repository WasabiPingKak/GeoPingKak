import type { Metadata } from "next";
import Image from "next/image";
import JsonLd from "@/components/shared/JsonLd";
import NoteBody from "@/components/daily-notes/NoteBody";
import NoteCollapse from "@/components/daily-notes/NoteCollapse";
import { loadDailyNotes } from "@/components/daily-notes/loadNotes";
import type { DailyNote } from "@/components/daily-notes/parseNote";
import { PAGE_DATES, toIsoDateTime } from "@/data/pageDates";

const URL = "https://geopingkak.web.app/daily-notes";
const TITLE = "GeoGuessr 每日挑戰心得 | 山葵冰角的解題思路 - GeoPingKak";
const DESCRIPTION =
  "山葵冰角玩 GeoGuessr 官方每日挑戰的心得紀錄，每一回合看到了什麼線索、怎麼縮小範圍、哪裡判斷錯了，附街景畫面。當天的題目預設收合，還沒玩的人不會被劇透。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    siteName: "GeoPingKak",
    locale: "zh_TW",
    type: "article",
    images: [
      {
        url: "https://geopingkak.web.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "GeoGuessr 每日挑戰心得 - GeoPingKak",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["https://geopingkak.web.app/og-image.png"],
  },
  other: {
    "article:published_time": PAGE_DATES["/daily-notes"].published,
    "article:modified_time": PAGE_DATES["/daily-notes"].modified,
  },
};

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

function formatTitle(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${y}/${m}/${d}（${weekday}）每日挑戰`;
}

// 成績圖只有距離跟分數，看不出國家，收合時也照樣顯示
function NotePreview({ note }: { note: DailyNote }) {
  if (!note.image) return null;
  return (
    <Image
      src={note.image}
      alt={`${note.date} 每日挑戰成績`}
      width={1080}
      height={1080}
      className="w-full max-w-sm rounded-lg"
    />
  );
}

function NoteContent({ note }: { note: DailyNote }) {
  return (
    <>
      {note.intro && (
        <div className="mb-4">
          <NoteBody body={note.intro} />
        </div>
      )}
      <ol className="space-y-6">
        {note.rounds.map((round, i) => (
          <li key={i} className="border-t border-zinc-700 pt-4">
            <h3 className="flex flex-wrap items-baseline gap-3 mb-2">
              <span className="text-zinc-400 text-sm">第 {i + 1} 回合</span>
              <span className="text-lg font-semibold text-white">{round.country}</span>
            </h3>
            <NoteBody body={round.body} />
            <p className="mt-3 text-sm text-zinc-400">
              得分{" "}
              <span
                className={
                  round.score === 5000
                    ? "text-lg font-bold text-amber-300"
                    : "text-lg font-semibold text-white"
                }
              >
                {round.score === 5000 ? "5K!" : round.score.toLocaleString()}
              </span>
            </p>
          </li>
        ))}
      </ol>
      {note.outro && (
        <div className="border-t border-zinc-700 mt-6 pt-4">
          <NoteBody body={note.outro} />
        </div>
      )}
    </>
  );
}

export default function DailyNotesPage() {
  const notes = loadDailyNotes();
  const allDates = notes.map((n) => n.date);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "GeoGuessr 每日挑戰心得",
    url: URL,
    inLanguage: "zh-TW",
    author: { "@type": "Person", name: "山葵冰角", url: "https://geopingkak.web.app/about" },
    datePublished: toIsoDateTime(PAGE_DATES["/daily-notes"].published),
    dateModified: toIsoDateTime(PAGE_DATES["/daily-notes"].modified),
  };

  return (
    <div className="max-w-4xl">
      <JsonLd data={jsonLd} />
      <h1 className="text-3xl font-bold mb-4">每日挑戰心得</h1>
      <p className="text-zinc-300 leading-relaxed mb-8">
        這裡記錄我玩 GeoGuessr{" "}
        <a
          href="https://www.geoguessr.com/daily-challenges/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-400 underline"
        >
          官方首頁每日挑戰
        </a>
        的心得
      </p>
      {notes.map((note) => (
        <NoteCollapse
          key={note.date}
          date={note.date}
          allDates={allDates}
          title={formatTitle(note.date)}
          total={note.rounds.reduce((sum, r) => sum + r.score, 0)}
          preview={note.image && <NotePreview note={note} />}
        >
          <NoteContent note={note} />
        </NoteCollapse>
      ))}
    </div>
  );
}
