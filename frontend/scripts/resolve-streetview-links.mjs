// 把 data/dailyNotes.ts 裡的 maps.app.goo.gl 短網址解析成完整的 Google 地圖網址，
// 存到 data/streetViewLinks.json，頁面再從完整網址取出街景座標與朝向來嵌入。
// 瀏覽器端受跨網域限制無法自己跟轉址，所以要在本機先跑：
//
//   node scripts/resolve-streetview-links.mjs
//
// 已經解析過的短網址會沿用，不會重抓。
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const NOTES = fileURLToPath(new URL("../data/dailyNotes.ts", import.meta.url));
const OUT = fileURLToPath(new URL("../data/streetViewLinks.json", import.meta.url));
const SHORT_RE = /https:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps)\/[A-Za-z0-9_-]+/g;

async function resolve(shortUrl) {
  let url = shortUrl;
  for (let hop = 0; hop < 5; hop++) {
    const res = await fetch(url, { redirect: "manual" });
    const next = res.headers.get("location");
    if (!next) break;
    url = new URL(next, url).toString();
    if (url.includes("/maps/@")) return url;
  }
  throw new Error(`轉址後沒有拿到街景網址：${shortUrl} → ${url}`);
}

const source = await readFile(NOTES, "utf8");
const shortUrls = [...new Set(source.match(SHORT_RE) ?? [])];

let existing = {};
try {
  existing = JSON.parse(await readFile(OUT, "utf8"));
} catch {
  // 第一次跑還沒有檔案
}

const result = {};
let failed = 0;
for (const shortUrl of shortUrls) {
  if (existing[shortUrl]) {
    result[shortUrl] = existing[shortUrl];
    continue;
  }
  try {
    result[shortUrl] = await resolve(shortUrl);
    console.log(`✔ ${shortUrl}`);
  } catch (err) {
    failed++;
    console.error(`✘ ${err.message}`);
  }
}

await writeFile(OUT, `${JSON.stringify(result, null, 2)}\n`);
console.log(`共 ${shortUrls.length} 個短網址，失敗 ${failed} 個，已寫入 data/streetViewLinks.json`);
if (failed > 0) process.exit(1);
