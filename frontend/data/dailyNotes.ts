// GeoGuessr 官方每日挑戰的遊玩心得。新的一天加在陣列最前面。
//
// 新增一篇的步驟：
// 1. 成績圖放到 public/daily-notes/<日期>.jpg
// 2. 在 DAILY_NOTES 最前面加一筆，date 用挑戰當天的日期（YYYY-MM-DD）
// 3. body 是每回合的心得，換行照原樣保留。
//    自成一行的街景網址（https://maps.app.goo.gl/... 或 https://www.google.com/maps/@...）
//    會顯示成可以拖曳的街景畫面
// 4. 有短網址的話跑一次 `node scripts/resolve-streetview-links.mjs`，
//    把短網址換成街景座標存進 data/streetViewLinks.json（沒跑的話只會顯示成一般連結）
// 5. 更新 data/pageDates.ts 的 "/daily-notes" modified 日期

export type DailyNoteRound = {
  /** 這回合的國家或地區 */
  country: string;
  score: number;
  body: string;
};

export type DailyNote = {
  /** 挑戰日期 YYYY-MM-DD */
  date: string;
  /** 成績圖路徑（public 底下），沒有就省略 */
  image?: string;
  rounds: DailyNoteRound[];
};

export const DAILY_NOTES: DailyNote[] = [
  {
    date: "2026-12-19",
    image: "/daily-notes/2026-12-19.jpg",
    rounds: [
      {
        country: "納米比亞",
        score: 2843,
        body: `開場有種很南非的感覺
不過看到車頭是皮卡，那就會是納米比亞
離開市區之後有看到一個 Oranjemund 與 Rosh Pinah
我以為 O 開頭的地名都在納米比亞北邊
所以完全沒找到
看到答案之後才發現原來 Oranjemund 就是最南邊靠海的那個城市
難怪氣氛上很像南非，畢竟就在旁邊
希望我以後會記得這個地名，橘子mund`,
      },
      {
        country: "法國",
        score: 4994,
        // TODO: 原文的 maps.app.goo.gl/Ym2oY… 被截斷，補上完整網址後取代這段說明
        body: `只看到 05 區碼，代表在法國西南方
沒看到黑色屋頂，所以離庇里牛斯山應該有點距離
本來以為死定了
結果看到一個有用的路標
法國居然存在有用的路標
Toulouse 很大
所以在附近也找到了 Montauban 與 Rodez
走出城鎮一部回頭看到地名 Albi
但我沒發現重生點旁邊就是鐵軌
沒找到正確的路口`,
      },
      {
        country: "越南",
        score: 4962,
        body: `從招牌文字上的各種記號認出來是越南文
確認透天房頂有尖尖，代表我們應該在北越
平原地形+灌溉用的渠道
大概是河內附近的紅河三角洲
從招牌知道地名是 Hai Hau
還有一個 DT 488c 的路碑
但始終找不到 DT 488
沒辦法再縮小範圍了
隨便點了個明顯不可能的河邊`,
      },
      {
        country: "新加坡",
        score: 5000,
        // TODO: 原文的 maps.app.goo.gl/vswhK… 被截斷，補上完整網址後插在 Sixth Avenue DT7 下一行
        body: `綠色路牌+靠左行駛+超大量的綠化
應該是新加坡的某個住宅區深處
成功逃出住宅區後找到一個捷運站
Sixth Avenue DT7
感謝地圖上有按照順序編好的捷運站圖示
馬上就找到捷運站回推住宅區`,
      },
      {
        country: "菲律賓",
        score: 4998,
        body: `看到一座大教堂跟附近的建築氛圍
教堂甚至用的是西班牙文寫的 Iglesia
一開始以為是南美洲
看了一下旁邊的招牌有完整的地名 San Fernando
突然意識到招牌上寫的是英文
所以這裡是菲律賓
在呂宋島北邊找到一個 San Fernando
但路的角度完全不對
走了幾步看看城市的規模
也不對
難道菲律賓繼承了西班牙殖民地的優良傳統
他們有兩座 San Fernando?
還真是
但是因為在第一個 San Fernando 浪費太多時間了
教堂也沒有明顯的 POI
沒有時間精確定位`,
      },
    ],
  },
];
