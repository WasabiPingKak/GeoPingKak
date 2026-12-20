import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FloatingCalendar from "../FloatingCalendar";
import { JUMP_EVENT } from "../noteDates";

const dates = ["2026-12-20", "2026-12-19", "2026-11-30"];

function openCalendar() {
  return userEvent.click(screen.getByRole("button", { name: "依日期瀏覽" }));
}

describe("FloatingCalendar", () => {
  beforeEach(() => {
    // 官方挑戰日期以 UTC 計，固定在 2026-12-20
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-20T05:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("opens on the newest month with only days that have notes enabled", async () => {
    render(<FloatingCalendar dates={dates} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await openCalendar();

    expect(screen.getByText("2026 年 12 月")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "19" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "18" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "20" }).className).toContain("bg-amber-900/70");
    expect(screen.getByRole("button", { name: "下個月" })).toBeDisabled();
  });

  it("goes back to an older month that has notes", async () => {
    render(<FloatingCalendar dates={dates} />);
    await openCalendar();
    await userEvent.click(screen.getByRole("button", { name: "上個月" }));

    expect(screen.getByText("2026 年 11 月")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "30" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "上個月" })).toBeDisabled();
  });

  it("closes and asks the note to open when a day is picked", async () => {
    const onJump = vi.fn();
    window.addEventListener(JUMP_EVENT, onJump);
    render(<FloatingCalendar dates={dates} />);
    await openCalendar();
    await userEvent.click(screen.getByRole("button", { name: "19" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect((onJump.mock.calls[0][0] as CustomEvent).detail).toBe("2026-12-19");
    expect(window.location.hash).toBe("#note-2026-12-19");
    window.removeEventListener(JUMP_EVENT, onJump);
  });
});
