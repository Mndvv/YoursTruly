import { describe, expect, it } from "bun:test";
import type { LyricLineData } from "@yourstruly/contracts";
import { DuetTurnResolver } from "../src/karaoke/DuetTurnResolver";

function makeLine(
  id: string,
  startMs: number,
  endMs: number,
  singer: 1 | 2 | "both",
): LyricLineData {
  return {
    id,
    startMs,
    endMs,
    text: `Line ${id}`,
    words: [{ text: id, startMs, endMs }],
    singer,
  };
}

describe("Karaoke: DuetTurnResolver", () => {
  const resolver = new DuetTurnResolver();
  const lines: LyricLineData[] = [
    makeLine("1", 5000, 8000, 1),
    makeLine("2", 8600, 11000, 2),
    makeLine("3", 11500, 14000, 2),
    makeLine("4", 14600, 17000, 1),
  ];

  it("plays instrumental during long intro before first line", () => {
    expect(resolver.resolve(lines, 1000)).toBe("instrumental");
  });

  it("plays artist during Singer 1 line", () => {
    expect(resolver.resolve(lines, 6000)).toBe("artist");
  });

  it("pre-rolls instrumental 350ms before Singer 2 line starts", () => {
    expect(resolver.resolve(lines, 8100)).toBe("artist");
    expect(resolver.resolve(lines, 8300)).toBe("instrumental");
  });

  it("holds instrumental across gap between consecutive Singer 2 lines", () => {
    expect(resolver.resolve(lines, 11250)).toBe("instrumental");
  });

  it("holds instrumental 400ms after Singer 2 line ends before Singer 1", () => {
    expect(resolver.resolve(lines, 14200)).toBe("instrumental");
    expect(resolver.resolve(lines, 14500)).toBe("artist");
  });

  it("plays instrumental during long outro after last line", () => {
    expect(resolver.resolve(lines, 20000)).toBe("instrumental");
  });
});
