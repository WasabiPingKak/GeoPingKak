# 每日挑戰心得

網站 `/daily-notes` 頁面的內容來源。build 時直接讀這裡的 txt 產生網頁。

```
daily-notes/
├── inbox/            工作區：草稿丟這裡，不進 git
└── YYYY-MM/          收納區：上架完的定稿，一個月一個資料夾
    ├── YYYY-MM-DD.txt
    └── YYYY-MM-DD.jpg   成績圖（也可以是 .png / .webp），檔名跟 txt 相同
```

## txt 格式

檔名就是挑戰日期。每回合以「回合數. 國家」開頭，最後一行是分數，回合之間空幾行都沒關係。
自成一行的 Google 地圖網址會顯示成街景畫面。

```
1. 納米比亞
開場有種很南非的感覺
...
2843

2. 法國
...
https://maps.app.goo.gl/ttS5vL9WcpkQoUBK8
...
4994
```

## 上架步驟

1. 整理 `inbox/` 的草稿成上面的格式，移到 `YYYY-MM/`，成績圖改成同檔名放在旁邊
2. 有短網址就在 `frontend/` 跑 `node scripts/resolve-streetview-links.mjs`
3. 更新 `frontend/data/pageDates.ts` 的 `/daily-notes` modified 日期
4. `npm test`（會檢查每一篇的格式）、`npm run build:staging`

成績圖會在 `npm run dev` / `build` 前自動複製到 `frontend/public/daily-notes/`，那邊不進 git。
