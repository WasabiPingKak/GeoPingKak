// app/quick-reference/page.tsx

import type { Metadata } from "next";
import RelatedLinks from "@/components/shared/RelatedLinks";
import { PAGE_DATES } from "@/data/pageDates";

export const metadata: Metadata = {
  title: "GeoGuessr 速查筆記 | 巴西、印尼、日本、馬來西亞、台灣辨識工具 - GeoPingKak",
  description: "GeoGuessr 實用速查工具，提供巴西與日本電話區碼對照表、印尼文地名查詢、馬來文路牌單字、台灣路燈編號對照等辨識資源，快速縮小範圍、提升答題準確度。",
  alternates: {
    canonical: "https://geopingkak.web.app/quick-reference",
  },
  openGraph: {
    title: "GeoGuessr 速查筆記 | 巴西、印尼辨識工具 - GeoPingKak",
    description: "GeoGuessr 實用速查工具：巴西電話區碼對照表、印尼文地名查詢，快速提升答題準確度。",
    url: "https://geopingkak.web.app/quick-reference",
    siteName: "GeoPingKak",
    locale: "zh_TW",
    type: "website",
    images: [
      {
        url: "https://geopingkak.web.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "GeoGuessr 速查筆記 - GeoPingKak",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GeoGuessr 速查筆記 - GeoPingKak",
    description: "巴西電話區碼、印尼文地名等 GeoGuessr 實用速查工具。",
    images: ["https://geopingkak.web.app/og-image.png"],
  },
  other: {
    "article:published_time": PAGE_DATES["/quick-reference"].published,
    "article:modified_time": PAGE_DATES["/quick-reference"].modified,
  },
};

export default function QuickReferencePage() {
  return (
    <div className="text-zinc-300 space-y-4">
      <h1 className="text-3xl font-bold mb-4">GeoGuessr 速查筆記</h1>
      <p>
        歡迎來到速查筆記！這裡整理了 GeoGuessr 遊戲中常用的速查資訊，幫助你快速辨識地點。
      </p>
      <p>
        請使用上方的分頁切換到你需要的查詢工具：
      </p>
      <ul className="list-disc list-inside space-y-2 ml-4">
        <li><strong>巴西電話區碼</strong>：透過路邊電話號碼快速判斷巴西城市位置</li>
        <li><strong>印尼文地名</strong>：常見印尼文地名、行政區劃對照表</li>
        <li><strong>日本地方區分</strong>：九大地方、47 都道府縣與市外電話區碼對照地圖</li>
        <li><strong>馬來文路牌單字</strong>：馬來西亞路牌與招牌常見的單字、縮寫對照表</li>
        <li><strong>台灣路燈編號</strong>：新北市路燈燈桿編號開頭對照行政區</li>
      </ul>
      <RelatedLinks links={[
        { href: "/tutorial", title: "入門教學", description: "從零開始學 GeoGuessr，掌握各種判斷技巧" },
        { href: "/glossary", title: "名詞解釋", description: "GeoGuessr 常見術語與遊戲名詞中文對照" },
        { href: "/daily-challenge", title: "每日免費挑戰", description: "每天更新的免費挑戰連結，不用登入直接玩" },
      ]} />
    </div>
  );
}
