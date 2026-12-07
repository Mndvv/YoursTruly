import { describe, expect, it } from "bun:test";
import type { LyricLineData } from "@yourstruly/contracts";
import { DuetLinePartitioner } from "../src/karaoke/DuetLinePartitioner";

describe("DuetLinePartitioner", () => {
  const partitioner = new DuetLinePartitioner();

  function makeLine(id: string, text: string): LyricLineData {
    return {
      id,
      text,
      startMs: 1000,
      endMs: 2000,
      transliteration: null,
      words: [],
    };
  }

  it("handles empty and single line edge cases", () => {
    expect(partitioner.partition([])).toEqual([]);
    const single = partitioner.partition([makeLine("1", "Hello world")]);
    expect(single[0].singer).toBe("both");
  });

  it("extracts explicit brackets tags like [Singer 1], [Singer 2], [Both]", () => {
    const input: LyricLineData[] = [
      makeLine("1", "[Singer 1] You were the shadow to my light"),
      makeLine("2", "[Singer 2] Did you feel us?"),
      makeLine("3", "[Both] Another start"),
    ];

    const result = partitioner.partition(input);
    expect(result[0].singer).toBe(1);
    expect(result[0].text).toBe("You were the shadow to my light");
    expect(result[1].singer).toBe(2);
    expect(result[1].text).toBe("Did you feel us?");
    expect(result[2].singer).toBe("both");
    expect(result[2].text).toBe("Another start");
  });

  it("fills missing tags using the last active singer until new tag appears", () => {
    const input: LyricLineData[] = [
      makeLine("1", "[S1] Line one"),
      makeLine("2", "Line two continues"),
      makeLine("3", "[S2] Line three from singer 2"),
      makeLine("4", "Line four continues"),
    ];

    const result = partitioner.partition(input);
    expect(result[0].singer).toBe(1);
    expect(result[1].singer).toBe(1);
    expect(result[2].singer).toBe(2);
    expect(result[3].singer).toBe(2);
  });

  it("automatically partitions untagged lyrics assigning repeated chorus lines to both", () => {
    const input: LyricLineData[] = [
      makeLine("1", "First verse line one"),
      makeLine("2", "First verse line two"),
      makeLine("3", "Second verse line one"),
      makeLine("4", "Second verse line two"),
      makeLine("5", "This is the chorus we sing"),
      makeLine("6", "We are invincible"),
      makeLine("7", "Third verse line one"),
      makeLine("8", "Third verse line two"),
      makeLine("9", "This is the chorus we sing"),
      makeLine("10", "We are invincible"),
    ];

    const result = partitioner.partition(input);
    // Repeated chorus climax should be "both"
    expect(result[8].singer).toBe("both");
    expect(result[9].singer).toBe("both");

    // First 4-line verse block goes to singer 1, next section starts with singer 2 and echoes to singer 1
    expect(result[0].singer).toBe(1);
    expect(result[1].singer).toBe(1);
    expect(result[4].singer).toBe(2);
    expect(result[5].singer).toBe(1);
  });

  it("supports participation=0 (sing-along) and participation=100 (full solo)", () => {
    const input: LyricLineData[] = [
      makeLine("1", "Line one"),
      makeLine("2", "Line two"),
      makeLine("3", "Line three"),
    ];

    const singAlong = partitioner.partition(input, { participation: 0 });
    expect(singAlong.every((l) => l.singer === "both")).toBe(true);

    const fullSolo = partitioner.partition(input, { participation: 100 });
    expect(fullSolo.every((l) => l.singer === 2)).toBe(true);
  });

  it("adapts stage share to participation setting (25% vs 75%)", () => {
    const input: LyricLineData[] = Array.from({ length: 12 }, (_, idx) => ({
      id: String(idx + 1),
      text: `Unique lyric line number ${idx + 1}`,
      startMs: idx * 5000,
      endMs: idx * 5000 + 3000,
      transliteration: null,
      words: [],
    }));

    const low = partitioner.partition(input, { participation: 25 });
    const high = partitioner.partition(input, { participation: 75 });
    const lowPlayerCount = low.filter((l) => l.singer === 2).length;
    const highPlayerCount = high.filter((l) => l.singer === 2).length;

    expect(lowPlayerCount).toBeLessThan(highPlayerCount);
    expect(lowPlayerCount).toBeGreaterThan(0);
    expect(highPlayerCount).toBeLessThan(input.length);
  });

  it("flips turns for call-and-response questions and short echoes", () => {
    const input: LyricLineData[] = [
      makeLine("1", "Where did you go last night?"),
      makeLine("2", "I was waiting by the station"),
      makeLine("3", "We walked through the rain all evening long"),
      makeLine("4", "(all night)"),
    ];

    const result = partitioner.partition(input, { participation: 50 });
    expect(result[0].singer).toBe(1);
    expect(result[1].singer).toBe(2);
    expect(result[2].singer).toBe(1);
    expect(result[3].singer).toBe(2);
  });
});
