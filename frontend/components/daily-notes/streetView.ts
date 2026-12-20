// 把 Google 地圖的街景網址轉成可以放進 iframe 的嵌入網址。
//
// 分享出來的完整網址長這樣：
//   https://www.google.com/maps/@25.03,121.56,3a,75y,90.5h,95.3t/data=!3m7!1e1!3m5!1s<panoId>!2e0...
// 「a」「y」兩段是視角相關數值（實際網址常見 3a、12a、170a），h 是水平朝向，
// t 是俯仰（90 為水平），data 裡 !1s 後面是街景全景圖 ID。
// maps.app.goo.gl 短網址要先轉址才拿得到上面的資訊，瀏覽器端受跨網域限制做不到，
// 所以由 scripts/resolve-streetview-links.mjs 事先解析好存進 data/streetViewLinks.json。

export type StreetViewPose = {
  panoId: string;
  lat: number;
  lng: number;
  heading: number;
  /** Google 網址裡的 t 值，90 為水平 */
  tilt: number;
  /** Google 網址裡的 y 值：垂直視野角度，越小代表放得越大，預設 75 */
  fov: number;
};

const POSE_RE = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),[\d.]+a,([\d.]+)y,([\d.]+)h(?:,([\d.]+)t)?/;
const PANO_RE = /!1s([^!]+)!2e/;

export function parseStreetViewUrl(url: string): StreetViewPose | null {
  const pose = POSE_RE.exec(url);
  const pano = PANO_RE.exec(url);
  if (!pose || !pano) return null;
  return {
    panoId: decodeURIComponent(pano[1]),
    lat: Number(pose[1]),
    lng: Number(pose[2]),
    fov: Number(pose[3]),
    heading: Number(pose[4]),
    tilt: pose[5] === undefined ? 90 : Number(pose[5]),
  };
}

/** 免金鑰的 Google 地圖街景嵌入網址（與「分享 → 嵌入地圖」產生的格式相同） */
export function toStreetViewEmbedUrl(pose: StreetViewPose): string {
  const pitch = round(pose.tilt - 90);
  const pb = [
    "!4v0",
    "!6m8",
    "!1m7",
    `!1s${encodeURIComponent(pose.panoId)}`,
    "!2m2",
    `!1d${pose.lat}`,
    `!2d${pose.lng}`,
    `!3f${round(pose.heading)}`,
    `!4f${pitch}`,
    `!5f${round(fovToZoom(pose.fov))}`,
  ].join("");
  return `https://www.google.com/maps/embed?pb=${pb}`;
}

const MAPS_URL_RE = /^https:\/\/(maps\.app\.goo\.gl|(www\.)?google\.[a-z.]+\/maps|goo\.gl\/maps)\//;

/** 整行只有一個 Google 地圖網址時才當成街景嵌入，句子中間的網址照一般文字處理 */
export function isMapsUrlLine(line: string): boolean {
  return MAPS_URL_RE.test(line.trim()) && !/\s/.test(line.trim());
}

// 嵌入畫面跟網頁上 iframe 的比例一致（aspect-video）
const EMBED_ASPECT = 16 / 9;

// 網址的 y 是垂直視野，嵌入網址的 !5f 是縮放等級，對應水平視野 = 180° / 2^zoom。
// 先依畫面比例把垂直視野換成水平視野再換算。預設 75y 算出來約 0.74，
// 跟 Google「嵌入地圖」產生的預設值 0.78 相近。
export function fovToZoom(verticalFov: number): number {
  const half = (verticalFov * Math.PI) / 360;
  const horizontalFov = (2 * Math.atan(Math.tan(half) * EMBED_ASPECT) * 180) / Math.PI;
  return Math.max(0, Math.log2(180 / horizontalFov));
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
