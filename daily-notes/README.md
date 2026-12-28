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
第 1 回合之前的文字是開頭語，最後一回合分數之後的文字是結語，兩者都可以省略。
自成一行的 Google 地圖網址會顯示成街景畫面，其他網址會變成可以點的連結。
用 Tab 分隔的連續幾行會排成表格，每一欄自動對齊。
中文與英文字母、數字、括號之間要有半形空白（例如「找到 R334 公路」「剛好 9 公里」），
上架時用腳本自動補，`npm test` 會檢查。

```
今天的題目其實滿鳥的（開頭語，可省略）

1. 納米比亞
開場有種很南非的感覺
...
2843

2. 法國
...
https://maps.app.goo.gl/ttS5vL9WcpkQoUBK8
...
4994

...

22548 壓線金牌（結語，可省略）
```

## 上架步驟

1. 整理 `inbox/` 的草稿成上面的格式，移到 `YYYY-MM/`，成績圖改成同檔名放在旁邊
2. 在 `frontend/` 跑 `node scripts/space-daily-notes.mjs` 補中英文之間的空白
3. 有短網址就在 `frontend/` 跑 `node scripts/resolve-streetview-links.mjs`
4. 更新 `frontend/data/pageDates.ts` 的 `/daily-notes` modified 日期
5. `npm test`（會檢查每一篇的格式與空白）、`npm run build:staging`

成績圖會在 `npm run dev` / `build` 前自動複製到 `frontend/public/daily-notes/`，那邊不進 git。
