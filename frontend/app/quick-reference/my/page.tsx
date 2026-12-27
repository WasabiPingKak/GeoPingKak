// src/app/quick-reference/my/page.tsx
import React from "react";
import JsonLd from "@/components/shared/JsonLd";
import { PAGE_DATES } from "@/data/pageDates";

export const metadata = {
  title: "馬來文路牌單字速查表 | GeoGuessr 馬來西亞辨識工具 - GeoPingKak",
  description:
    "GeoGuessr 馬來西亞地圖速查：路名、方位、行政區、地形、學校與公共設施的馬來文單字和常見縮寫對照，看懂路牌與招牌。",
  openGraph: {
    title: "馬來文路牌單字速查表 | GeoGuessr 工具 - GeoPingKak",
    description: "馬來西亞路牌與招牌常見的馬來文單字、縮寫與中文對照",
    type: "article",
    url: "https://geopingkak.web.app/quick-reference/my",
    siteName: "GeoPingKak",
    locale: "zh_TW",
    images: [
      {
        url: "https://geopingkak.web.app/og-image.png",
        width: 1200,
        height: 630,
        alt: "馬來文路牌單字速查表 - GeoPingKak",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "馬來文路牌單字速查表 - GeoPingKak",
    description: "GeoGuessr 馬來西亞辨識必備工具",
    images: ["https://geopingkak.web.app/og-image.png"],
  },
  alternates: {
    canonical: "https://geopingkak.web.app/quick-reference/my",
  },
  other: {
    "article:published_time": PAGE_DATES["/quick-reference/my"].published,
    "article:modified_time": PAGE_DATES["/quick-reference/my"].modified,
  },
};

interface Word {
  malay: string;
  zh: string;
  abbr?: string;
}

const WORD_GROUPS: { title: string; words: Word[] }[] = [
  {
    title: "路名與方向",
    words: [
      { malay: "Jalan", abbr: "Jln.", zh: "路" },
      { malay: "Lorong", abbr: "Lrg.", zh: "巷" },
      { malay: "Lebuh", abbr: "Lbh.", zh: "大道" },
      { malay: "Lebuh Raya", zh: "高速公路" },
      { malay: "Persiaran", zh: "大道、林蔭道" },
      { malay: "Simpang", abbr: "Spg.", zh: "岔路" },
      { malay: "Simpang ke", zh: "通往某地的岔路" },
      { malay: "Utara", zh: "北" },
      { malay: "Selatan", zh: "南" },
      { malay: "Timur", zh: "東" },
      { malay: "Barat", zh: "西" },
      { malay: "Tengah", zh: "中部" },
    ],
  },
  {
    title: "行政區與聚落",
    words: [
      { malay: "Negeri", zh: "州" },
      { malay: "Daerah", zh: "縣" },
      { malay: "Mukim", zh: "副縣、鄉區" },
      { malay: "Wilayah Persekutuan", abbr: "W.P.", zh: "聯邦直轄區" },
      { malay: "Bandar", abbr: "Bdr.", zh: "城鎮" },
      { malay: "Pusat Bandar", zh: "市中心" },
      { malay: "Pusat Bandaraya", zh: "市中心" },
      { malay: "Kota", abbr: "Kt.", zh: "城" },
      { malay: "Pekan", abbr: "Pkn.", zh: "小鎮" },
      { malay: "Kampung", abbr: "Kg.", zh: "村莊、甘榜" },
      { malay: "Desa", abbr: "Dsa.", zh: "鄉村" },
      { malay: "Taman", abbr: "Tmn.", zh: "花園、住宅區" },
      { malay: "Kawasan", abbr: "Kws.", zh: "地區" },
    ],
  },
  {
    title: "地形與自然",
    words: [
      { malay: "Bukit", abbr: "Bkt.", zh: "山丘，較低的山" },
      { malay: "Gunung", abbr: "Gng.", zh: "高山" },
      { malay: "Lembah", zh: "山谷" },
      { malay: "Sungai", abbr: "Sg.", zh: "河" },
      { malay: "Hulu", zh: "上游" },
      { malay: "Hilir", zh: "下游" },
      { malay: "Air / Ayer", zh: "水" },
      { malay: "Parit", abbr: "Prt.", zh: "溝渠" },
      { malay: "Pulau", abbr: "P.", zh: "島" },
      { malay: "Tanjung", abbr: "Tg.", zh: "岬角" },
      { malay: "Teluk", abbr: "Tlk.", zh: "海灣" },
      { malay: "Pantai", abbr: "Pnt.", zh: "海灘、海邊" },
      { malay: "Hutan", abbr: "Htn.", zh: "森林" },
      { malay: "Padang", abbr: "Pdg.", zh: "平地、草場、運動場" },
      { malay: "Ladang", abbr: "Ldg.", zh: "農場" },
    ],
  },
  {
    title: "學校",
    words: [
      { malay: "Sekolah", abbr: "Sek.", zh: "學校" },
      { malay: "Sekolah Rendah", abbr: "Sek. Ren.", zh: "小學" },
      { malay: "Sekolah Menengah", abbr: "Sek. Men.", zh: "中學" },
      { malay: "Sekolah Jenis Kebangsaan", abbr: "SJK", zh: "國民型學校，(C) 華文、(T) 坦米爾文" },
      { malay: "Cina", abbr: "C", zh: "華文" },
      { malay: "Universiti", abbr: "Uni.", zh: "大學" },
    ],
  },
  {
    title: "公共設施與商店",
    words: [
      { malay: "Klinik", abbr: "Klin.", zh: "診所" },
      { malay: "Balai Polis", zh: "警察局" },
      { malay: "Balai Bomba", zh: "消防局" },
      { malay: "Pejabat Pos", zh: "郵局" },
      { malay: "Perpustakaan", abbr: "Perp.", zh: "圖書館" },
      { malay: "Muzium", zh: "博物館" },
      { malay: "Dewan", zh: "大禮堂" },
      { malay: "Taman Rekreasi", zh: "休閒公園" },
      { malay: "Pasar", zh: "市場" },
      { malay: "Pasaraya", zh: "超級市場" },
      { malay: "Kedai", zh: "商店" },
      { malay: "Pusat Beli-belah", zh: "購物中心" },
      { malay: "Restoran", zh: "餐廳" },
      { malay: "Stesen Minyak", zh: "加油站" },
    ],
  },
  {
    title: "宗教場所",
    words: [
      { malay: "Masjid", zh: "清真寺" },
      { malay: "Surau", zh: "祈禱室" },
      { malay: "Gereja", zh: "教堂" },
      { malay: "Kuil", zh: "廟宇" },
      { malay: "Tokong", zh: "華人寺廟" },
    ],
  },
];

export default function MalaysiaQuickReferencePage() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-8 text-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "首頁", item: "https://geopingkak.web.app/" },
            {
              "@type": "ListItem",
              position: 2,
              name: "速查筆記",
              item: "https://geopingkak.web.app/quick-reference",
            },
            { "@type": "ListItem", position: 3, name: "馬來文路牌單字" },
          ],
        }}
      />
      <h1 className="text-3xl font-semibold mb-2">馬來文路牌單字速查表</h1>
      <p className="text-zinc-400 mb-6">
        馬來西亞路牌和招牌上常見的馬來文，很多會用縮寫。先認出哪些是普通單字，剩下的才是要找的地名。
      </p>
      <p className="mb-8 text-sm text-zinc-300 leading-relaxed">
        路牌寫著 <strong className="text-white">Pusat Bandar</strong>{" "}
        時，意思是往前可以到市中心，別把它當成地名去找。
      </p>

      <div className="grid items-start gap-4 text-sm text-zinc-300 md:grid-cols-2">
        {WORD_GROUPS.map((group) => (
          <section
            key={group.title}
            className="rounded-md border border-zinc-700 bg-zinc-900/60 p-4"
          >
            <h2 className="mb-3 text-lg font-semibold text-white">{group.title}</h2>
            <table className="w-full text-left">
              <thead className="text-xs text-zinc-500">
                <tr>
                  <th className="pb-1 pr-3 font-normal">馬來文</th>
                  <th className="pb-1 pr-3 font-normal">縮寫</th>
                  <th className="pb-1 font-normal">中文</th>
                </tr>
              </thead>
              <tbody>
                {group.words.map((word) => (
                  <tr key={word.malay} className="border-t border-zinc-800 align-top">
                    <td className="py-1.5 pr-3 font-medium text-white" lang="ms">
                      {word.malay}
                    </td>
                    <td className="py-1.5 pr-3 whitespace-nowrap text-zinc-400" lang="ms">
                      {word.abbr}
                    </td>
                    <td className="py-1.5">{word.zh}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>

      <p className="mt-6 text-xs text-zinc-500">＊整理自直播聊天室觀眾的分享。</p>
    </main>
  );
}
