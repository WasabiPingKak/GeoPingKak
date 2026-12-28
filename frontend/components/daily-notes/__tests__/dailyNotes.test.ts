import { challengeDateOf, decideDisplay } from "../spoiler";
import {
  fovToZoom,
  isMapsUrlLine,
  parseStreetViewUrl,
  toStreetViewEmbedUrl,
} from "../streetView";
import { loadDailyNotes } from "../loadNotes";
import {
  datesWithin,
  monthGrid,
  monthLabel,
  noteAnchorId,
  noteShortLabel,
  noteTitle,
  shiftMonth,
} from "../noteDates";
import { toNoteBlocks } from "../noteBlocks";
import { parseNoteText } from "../parseNote";
import streetViewLinks from "@/data/streetViewLinks.json";
import { spaceCjkLine, spaceCjkText } from "../../../scripts/lib/cjk-spacing.mjs";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const FULL_URL =
  "https://www.google.com/maps/@43.6046,1.4442,3a,75y,123.45h,95.5t/data=" +
  "!3m7!1e1!3m5!1sAbC-123_xyz!2e0!6shttps:%2F%2Fstreetviewpixels!7i16384!8i8192?entry=tts";

describe("toNoteBlocks", () => {
  it("groups consecutive tab-separated lines into one table", () => {
    const body = "前文\n俄語\tгород\tг.\n烏克蘭語\tмісто\tм.\n都代表城市\n第二行";
    expect(toNoteBlocks(body)).toEqual([
      { kind: "text", text: "前文" },
      {
        kind: "table",
        rows: [
          ["俄語", "город", "г."],
          ["烏克蘭語", "місто", "м."],
        ],
      },
      { kind: "text", text: "都代表城市\n第二行" },
    ]);
  });

  it("keeps map links as separate blocks", () => {
    const url = "https://maps.app.goo.gl/abc";
    expect(toNoteBlocks(`前文\n${url}\n後文`)).toEqual([
      { kind: "text", text: "前文" },
      { kind: "map", url },
      { kind: "text", text: "後文" },
    ]);
  });
});

describe("parseStreetViewUrl", () => {
  it("reads position, heading, tilt and pano id from a full street view URL", () => {
    expect(parseStreetViewUrl(FULL_URL)).toEqual({
      panoId: "AbC-123_xyz",
      lat: 43.6046,
      lng: 1.4442,
      heading: 123.45,
      tilt: 95.5,
      fov: 75,
    });
  });

  it("accepts the varying 'a' value seen in real shared links", () => {
    const real =
      "https://www.google.com/maps/@43.9187516,2.1193649,170a,24.5y,275.24h,95.64t/data=" +
      "!3m7!1e1!3m5!1s-kTe7TdeEY9a4IeZELC_6Q!2e0!6shttps:%2F%2Fx!7i16384!8i8192";
    expect(parseStreetViewUrl(real)).toMatchObject({
      panoId: "-kTe7TdeEY9a4IeZELC_6Q",
      heading: 275.24,
      tilt: 95.64,
      fov: 24.5,
    });
  });

  it("reads place-style links that point at a street view", () => {
    const place =
      "https://www.google.com/maps/place/Denkmal+MIG/@46.858855,74.9724189,382a,37.6y," +
      "172.38h,98.17t/data=!3m7!1e1!3m5!1sL2LNn-z0THBMJ1Lyn0oo5Q!2e0!6shttps:%2F%2Fx" +
      "!4m6!3m5!1s0x426f8f004af1b121:0x9e5994727e5761b4";
    expect(parseStreetViewUrl(place)).toMatchObject({ panoId: "L2LNn-z0THBMJ1Lyn0oo5Q" });
  });

  it("returns null for short links and non street view URLs", () => {
    expect(parseStreetViewUrl("https://maps.app.goo.gl/abc")).toBeNull();
    expect(parseStreetViewUrl("https://www.google.com/maps/@25.03,121.56,15z")).toBeNull();
  });
});

describe("toStreetViewEmbedUrl", () => {
  it("builds a keyless embed URL with pitch relative to the horizon", () => {
    const url = toStreetViewEmbedUrl(parseStreetViewUrl(FULL_URL)!);
    expect(url).toContain("https://www.google.com/maps/embed?pb=");
    expect(url).toContain("!1sAbC-123_xyz!2m2!1d43.6046!2d1.4442!3f123.45!4f5.5!5f0.74");
  });

  it("zooms in further when the shared link has a narrower field of view", () => {
    expect(fovToZoom(75)).toBeCloseTo(0.744, 2);
    expect(fovToZoom(24.5)).toBeGreaterThan(fovToZoom(48.9));
    expect(fovToZoom(48.9)).toBeGreaterThan(fovToZoom(75));
  });
});

describe("isMapsUrlLine", () => {
  it("only treats a line holding a single maps URL as an embed", () => {
    expect(isMapsUrlLine("https://maps.app.goo.gl/Ym2oYabc")).toBe(true);
    expect(isMapsUrlLine("  " + FULL_URL + " ")).toBe(true);
    expect(isMapsUrlLine("看這裡 https://maps.app.goo.gl/Ym2oYabc")).toBe(false);
    expect(isMapsUrlLine("https://example.com/maps/x")).toBe(false);
  });
});

describe("decideDisplay", () => {
  // 台灣 12/21 早上 9 點 = UTC 12/21 01:00，官方已換成 12/21 的題目
  const morning = new Date("2026-12-21T01:00:00Z");
  // 台灣 12/21 早上 7 點 = UTC 12/20 23:00，官方還是 12/20 的題目
  const earlyMorning = new Date("2026-12-20T23:00:00Z");

  it("uses the UTC date because the official challenge resets at midnight UTC", () => {
    expect(challengeDateOf(morning)).toBe("2026-12-21");
    expect(challengeDateOf(earlyMorning)).toBe("2026-12-20");
  });

  it("hides today's note, opens the latest past one and collapses the rest", () => {
    const dates = ["2026-12-21", "2026-12-20", "2026-12-19"];
    expect(decideDisplay(dates, challengeDateOf(morning))).toEqual([
      "spoiler",
      "open",
      "collapsed",
    ]);
  });

  it("opens the newest note once its challenge day is over", () => {
    const dates = ["2026-12-20", "2026-12-19"];
    expect(decideDisplay(dates, challengeDateOf(morning))).toEqual(["open", "collapsed"]);
  });

  it("keeps a note hidden before 8 a.m. Taiwan time on the next day", () => {
    const dates = ["2026-12-20", "2026-12-19"];
    expect(decideDisplay(dates, challengeDateOf(earlyMorning))).toEqual(["spoiler", "open"]);
  });
});

describe("parseNoteText", () => {
  it("splits rounds, takes the last line as score and keeps the body lines", () => {
    const text = "1. 納米比亞\n開場\n看到皮卡\n2,843\n\n\n2. 法國\n路標\n" +
      "maps.app.goo.gl/abc123\n5000 \n";
    expect(parseNoteText(text)).toEqual({
      intro: "",
      rounds: [
        { country: "納米比亞", score: 2843, body: "開場\n看到皮卡" },
        { country: "法國", score: 5000, body: "路標\nhttps://maps.app.goo.gl/abc123" },
      ],
      outro: "",
    });
  });

  it("reads the intro before round 1 and the outro after the last score", () => {
    const text = "今天很難\n\n1. 祕魯\n黑白方桿\n3322\n\n後來去查了\n結果還是金牌 22631\n";
    expect(parseNoteText(text)).toEqual({
      intro: "今天很難",
      rounds: [{ country: "祕魯", score: 3322, body: "黑白方桿" }],
      outro: "後來去查了\n結果還是金牌 22631",
    });
  });

  it("does not allow text after the score in a middle round", () => {
    expect(() => parseNoteText("1. 祕魯\n3322\n多出來\n2. 阿曼\n4998\n")).toThrow("第 1 回合");
  });

  it("does not treat a body line like '3. xxx' as a header out of order", () => {
    const { rounds } = parseNoteText("1. 越南\n3. 這行是內文\n4962\n");
    expect(rounds).toHaveLength(1);
    expect(rounds[0].body).toBe("3. 這行是內文");
  });

  it("throws when a round does not end with a score", () => {
    expect(() => parseNoteText("1. 越南\n沒有分數\n")).toThrow("第 1 回合");
    expect(() => parseNoteText("1. 越南\n5001\n")).toThrow("0 到 5000");
    expect(() => parseNoteText("沒有標題\n")).toThrow();
  });
});

describe("spaceCjkLine", () => {
  it("adds spaces between Chinese and letters, digits or brackets", () => {
    expect(spaceCjkLine("找了很久才找到R334")).toBe("找了很久才找到 R334");
    expect(spaceCjkLine("剛好9公里")).toBe("剛好 9 公里");
    expect(spaceCjkLine("看到Ž字母與Ų")).toBe("看到 Ž 字母與 Ų");
    expect(spaceCjkLine("城市г.Белогорск附近")).toBe("城市 г.Белогорск 附近");
    expect(spaceCjkLine("烏斯懷亞(Ushuaia)北邊")).toBe("烏斯懷亞 (Ushuaia) 北邊");
    expect(spaceCjkLine("剩下50%的時間")).toBe("剩下 50% 的時間");
  });

  it("leaves punctuation, existing spaces and URLs alone", () => {
    expect(spaceCjkLine("有點太多愛爾蘭了?")).toBe("有點太多愛爾蘭了?");
    expect(spaceCjkLine("「R334」，對吧")).toBe("「R334」，對吧");
    expect(spaceCjkLine("1. 土耳其")).toBe("1. 土耳其");
    const url = "https://maps.app.goo.gl/YkPLiZjc6UR5UQKt5";
    expect(spaceCjkLine(url)).toBe(url);
    expect(spaceCjkLine(`看這裡${url}很清楚`)).toBe(`看這裡 ${url} 很清楚`);
  });
});

describe("daily-notes 收納區", () => {
  it("has spaces between Chinese and other characters (run scripts/space-daily-notes.mjs)", () => {
    const root = path.resolve(__dirname, "../../../../daily-notes");
    const months = readdirSync(root).filter((m) => /^\d{4}-\d{2}$/.test(m));
    for (const month of months) {
      for (const file of readdirSync(path.join(root, month))) {
        if (!file.endsWith(".txt")) continue;
        const text = readFileSync(path.join(root, month, file), "utf8");
        const lines = text.split("\n");
        spaceCjkText(text)
          .split("\n")
          .forEach((fixed, i) => expect(lines[i], `${month}/${file} 第 ${i + 1} 行`).toBe(fixed));
      }
    }
  });

  const notes = loadDailyNotes();

  it("parses every archived note, sorted newest first with unique dates", () => {
    expect(notes.length).toBeGreaterThan(0);
    const dates = notes.map((n) => n.date);
    expect(new Set(dates).size).toBe(dates.length);
    expect([...dates].sort().reverse()).toEqual(dates);
    for (const note of notes) expect(note.rounds.length, note.date).toBe(5);
  });

  it("has every short link resolved (run scripts/resolve-streetview-links.mjs)", () => {
    const resolved = streetViewLinks as Record<string, string>;
    for (const note of notes) {
      for (const round of note.rounds) {
        for (const line of round.body.split("\n")) {
          if (isMapsUrlLine(line) && line.includes("goo.gl")) {
            expect(resolved[line.trim()], `${note.date} ${line}`).toBeDefined();
          }
        }
      }
    }
  });

  it("finds the score image next to the text", () => {
    const first = notes.find((n) => n.date === "2026-12-19");
    expect(first?.image).toBe("/daily-notes/2026-12/2026-12-19.jpg");
  });

  it("only stores resolved links that parse as street view", () => {
    for (const [short, full] of Object.entries(streetViewLinks as Record<string, string>)) {
      expect(parseStreetViewUrl(full), short).not.toBeNull();
    }
  });
});

describe("noteDates", () => {
  it("formats titles, short labels and anchors with the weekday", () => {
    expect(noteTitle("2026-12-19")).toBe("2026/12/19（六）每日挑戰");
    expect(noteShortLabel("2026-12-20")).toBe("12/20（日）");
    expect(noteAnchorId("2026-12-20")).toBe("note-2026-12-20");
    expect(monthLabel("2027-01")).toBe("2027 年 1 月");
  });

  it("builds a Sunday-first month grid", () => {
    // 2026-12-01 是星期二，前面補兩格
    const grid = monthGrid("2026-12");
    expect(grid.slice(0, 3)).toEqual([null, null, 1]);
    expect(grid.filter((d) => d !== null)).toHaveLength(31);
    expect(monthGrid("2028-02").filter((d) => d !== null)).toHaveLength(29);
  });

  it("shifts months across year boundaries", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
  });

  it("keeps only notes within the last 7 days including the reference day", () => {
    const dates = ["2026-12-20", "2026-12-14", "2026-12-13", "2026-11-30"];
    expect(datesWithin(dates, "2026-12-20", 7)).toEqual(["2026-12-20", "2026-12-14"]);
    expect(datesWithin(dates, "2027-01-02", 7)).toEqual([]);
  });
});
