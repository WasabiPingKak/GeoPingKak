import { decideDisplay, todayKeys } from "../spoiler";
import {
  fovToZoom,
  isMapsUrlLine,
  parseStreetViewUrl,
  toStreetViewEmbedUrl,
} from "../streetView";
import { DAILY_NOTES } from "@/data/dailyNotes";
import streetViewLinks from "@/data/streetViewLinks.json";

const FULL_URL =
  "https://www.google.com/maps/@43.6046,1.4442,3a,75y,123.45h,95.5t/data=" +
  "!3m7!1e1!3m5!1sAbC-123_xyz!2e0!6shttps:%2F%2Fstreetviewpixels!7i16384!8i8192?entry=tts";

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
  // 台灣 12/21 早上 9 點 = UTC 12/21 01:00
  const morning = new Date("2026-12-21T01:00:00Z");
  // 台灣 12/21 早上 7 點 = UTC 12/20 23:00，UTC 還在前一天
  const earlyMorning = new Date("2026-12-20T23:00:00Z");

  it("hides today's note, opens the latest past one and collapses the rest", () => {
    const dates = ["2026-12-21", "2026-12-20", "2026-12-19"];
    expect(decideDisplay(dates, todayKeys(morning))).toEqual(["spoiler", "open", "collapsed"]);
  });

  it("opens the newest note once its day is over", () => {
    const dates = ["2026-12-20", "2026-12-19"];
    expect(decideDisplay(dates, todayKeys(morning))).toEqual(["open", "collapsed"]);
  });

  it("keeps a note hidden while either Taiwan or UTC is still on its day", () => {
    expect(todayKeys(earlyMorning)).toEqual(["2026-12-21", "2026-12-20"]);
    expect(decideDisplay(["2026-12-20", "2026-12-19"], todayKeys(earlyMorning))).toEqual([
      "spoiler",
      "open",
    ]);
  });
});

describe("DAILY_NOTES", () => {
  it("is sorted newest first with unique YYYY-MM-DD dates", () => {
    const dates = DAILY_NOTES.map((n) => n.date);
    for (const d of dates) expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(new Set(dates).size).toBe(dates.length);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it("has scores between 0 and 5000", () => {
    for (const note of DAILY_NOTES) {
      for (const round of note.rounds) {
        expect(round.score).toBeGreaterThanOrEqual(0);
        expect(round.score).toBeLessThanOrEqual(5000);
      }
    }
  });

  it("only stores resolved links that parse as street view", () => {
    for (const [short, full] of Object.entries(streetViewLinks as Record<string, string>)) {
      expect(parseStreetViewUrl(full), short).not.toBeNull();
    }
  });
});
