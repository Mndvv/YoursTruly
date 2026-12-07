import { describe, expect, it } from "bun:test";
import type { LyricaDataPayload } from "@yourstruly/contracts";
import { LineSyncedLyricaStrategy } from "../src/normalization/LineSyncedLyricaStrategy";
import { LyricsNormalizer } from "../src/normalization/LyricsNormalizer";
import { PlainTextLyricaStrategy } from "../src/normalization/PlainTextLyricaStrategy";
import { WordSyncedLyricaStrategy } from "../src/normalization/WordSyncedLyricaStrategy";

describe("Normalization Strategies", () => {
  const normalizer = new LyricsNormalizer();

  it("normalizes word-synced Lyrica payload", () => {
    const payload: LyricaDataPayload = {
      source: "lrclib",
      artist: "Coldplay",
      title: "Yellow",
      hasTimestamps: true,
      lyrics: [
        {
          id: "lrc_0",
          text: "Look at the stars",
          start_time: 36189,
          end_time: 37719,
          words: [
            { word: "Look", start: 36189, end: 36520 },
            { word: "at", start: 36520, end: 36800 },
          ],
        },
      ],
    };

    const strategy = new WordSyncedLyricaStrategy();
    expect(strategy.canHandle(payload)).toBe(true);

    const result = normalizer.normalize(payload);
    expect(result.getSyncLevel()).toBe("word");
    expect(result.getLines().length).toBe(1);
    expect(result.getLines()[0].getWords().length).toBe(2);
    expect(result.getLines()[0].getWords()[0].getStartMs()).toBe(36189);
  });

  it("normalizes line-synced Lyrica payload and proportionally tokenizes words", () => {
    const payload: LyricaDataPayload = {
      source: "lrclib",
      artist: "Coldplay",
      title: "Yellow",
      hasTimestamps: true,
      lyrics: [
        {
          id: "lrc_0",
          text: "Look stars",
          start_time: 1000,
          end_time: 3000,
        },
      ],
    };

    const strategy = new LineSyncedLyricaStrategy();
    expect(strategy.canHandle(payload)).toBe(true);

    const result = normalizer.normalize(payload);
    expect(result.getSyncLevel()).toBe("line");
    const words = result.getLines()[0].getWords();
    expect(words.length).toBe(2);
    expect(words[0].getStartMs()).toBe(1000);
    expect(words[1].getEndMs()).toBe(3000);
  });

  it("normalizes plain text string payload", () => {
    const payload: LyricaDataPayload = {
      source: "genius",
      artist: "Coldplay",
      title: "Yellow",
      lyrics: "Look at the stars\nLook how they shine",
    };

    const strategy = new PlainTextLyricaStrategy();
    expect(strategy.canHandle(payload)).toBe(true);

    const result = normalizer.normalize(payload);
    expect(result.getSyncLevel()).toBe("plain");
    expect(result.getLines().length).toBe(2);
    expect(result.getLines()[0].getStartMs()).toBeNull();
  });

  it("caps line and word duration before an unmarked musical riff in LRC lyrics", () => {
    const payload: LyricaDataPayload = {
      source: "lrclib",
      artist: "Neck Deep",
      title: "December",
      hasTimestamps: true,
      lyrics: "[00:10.00] Last line before riff\n[00:35.00] First line after riff",
    };

    const result = normalizer.normalize(payload);
    const lines = result.getLines();
    expect(lines.length).toBe(2);
    const firstEnd = lines[0].getEndMs() ?? 0;
    expect(firstEnd).toBeLessThan(18000);
    const words = lines[0].getWords();
    expect(words[words.length - 1].getEndMs()).toBe(firstEnd);
  });

  it("sanitizes already-stored line-synced lyrics that have stretched musical-riff gaps", () => {
    const sanitized = LineSyncedLyricaStrategy.sanitizeLineSyncedData({
      source: "lrclib",
      syncLevel: "line",
      hasTransliteration: false,
      lines: [
        {
          id: "l1",
          text: "It's been a long, lonely December",
          startMs: 143030,
          endMs: 159530,
          transliteration: null,
          words: [
            { id: "w1", text: "It's", startMs: 143030, endMs: 145000, isGapEligible: true },
            { id: "w2", text: "been", startMs: 145000, endMs: 147000, isGapEligible: true },
            { id: "w3", text: "a", startMs: 147000, endMs: 148000, isGapEligible: false },
            { id: "w4", text: "long,", startMs: 148000, endMs: 151000, isGapEligible: true },
            { id: "w5", text: "lonely", startMs: 151000, endMs: 155000, isGapEligible: true },
            { id: "w6", text: "December", startMs: 155000, endMs: 159530, isGapEligible: true },
          ],
        },
      ],
    });

    const line = sanitized.lines[0];
    expect(line.endMs).toBeLessThan(150000);
    expect(line.words[line.words.length - 1].endMs).toBe(line.endMs);
  });
});
