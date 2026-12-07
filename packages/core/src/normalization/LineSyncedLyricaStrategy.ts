import type {
  LyricaDataPayload,
  LyricaLineItem,
  SongLyricsData,
  WordTokenData,
} from "@yourstruly/contracts";
import { LyricLine } from "../domain/LyricLine";
import { SongLyrics } from "../domain/SongLyrics";
import { WordToken } from "../domain/WordToken";
import type { ILyricsNormalizationStrategy } from "./ILyricsNormalizationStrategy";

export class LineSyncedLyricaStrategy implements ILyricsNormalizationStrategy {
  public canHandle(payload: LyricaDataPayload): boolean {
    const lines = this.getLines(payload);
    if (lines.length === 0) return false;
    return lines.some(
      (line) => line.start_time !== undefined && (!line.words || line.words.length === 0),
    );
  }

  public normalize(payload: LyricaDataPayload): SongLyrics {
    const rawLines = this.getLines(payload);
    const romanizedLines = this.splitRomanized(payload.romanized_lyrics);

    const lines = rawLines.map((rawLine, lineIdx) => {
      const lineId = rawLine.id ?? `line_${lineIdx + 1}`;
      const effectiveEndMs = this.resolveEffectiveEndMs(rawLine);
      const boundedLine: LyricaLineItem = { ...rawLine, end_time: effectiveEndMs ?? undefined };
      const lineWords = this.tokenizeLine(lineId, boundedLine);

      return new LyricLine({
        id: lineId,
        startMs: rawLine.start_time ?? null,
        endMs: effectiveEndMs,
        text: rawLine.text,
        transliteration: romanizedLines[lineIdx] ?? null,
        words: lineWords,
      });
    });

    return new SongLyrics({
      source: payload.source,
      syncLevel: "line",
      hasTransliteration: romanizedLines.length > 0,
      lines,
    });
  }

  private tokenizeLine(lineId: string, rawLine: LyricaLineItem): WordToken[] {
    const rawWords = rawLine.text.trim().split(/\s+/).filter(Boolean);
    const startMs = rawLine.start_time ?? 0;
    const endMs = rawLine.end_time ?? startMs + 3000;
    const totalDuration = Math.max(endMs - startMs, rawWords.length * 200);
    const totalChars = rawWords.reduce((sum, w) => sum + w.length, 0) || 1;

    let currentStart = startMs;
    return rawWords.map((word, wordIdx) => {
      const wordShare = word.length / totalChars;
      const wordDuration = Math.round(totalDuration * wordShare);
      const wordEnd = Math.min(endMs, currentStart + wordDuration);
      const token = new WordToken({
        id: `${lineId}_w${wordIdx + 1}`,
        text: word,
        startMs: currentStart,
        endMs: wordEnd,
        isGapEligible: word.length > 1,
      });
      currentStart = wordEnd;
      return token;
    });
  }

  private getLines(payload: LyricaDataPayload): LyricaLineItem[] {
    if (Array.isArray(payload.timed_lyrics) && payload.timed_lyrics.length > 0) {
      return payload.timed_lyrics;
    }
    if (Array.isArray(payload.lyrics)) {
      return payload.lyrics;
    }
    if (typeof payload.lyrics === "string" && /\[\d{2}:\d{2}/.test(payload.lyrics)) {
      return this.parseLrcString(payload.lyrics);
    }
    return [];
  }

  public static sanitizeLineSyncedData(data: SongLyricsData): SongLyricsData {
    if (data.syncLevel !== "line") return data;
    const strategy = new LineSyncedLyricaStrategy();
    const lines = data.lines.map((line) => strategy.sanitizeStoredLine(line));
    return { ...data, lines };
  }

  private sanitizeStoredLine(
    line: SongLyricsData["lines"][number],
  ): SongLyricsData["lines"][number] {
    if (line.startMs === null || line.endMs === null) return line;
    const maxDuration = Math.max(7500, Math.round(this.estimateLineDurationMs(line.text) * 1.4));
    if (line.endMs - line.startMs <= maxDuration) return line;

    const cappedEndMs = line.startMs + this.estimateLineDurationMs(line.text);
    const words = this.reinterpolateStoredWords(line.words, line.startMs, cappedEndMs);
    return { ...line, endMs: cappedEndMs, words };
  }

  private reinterpolateStoredWords(
    words: WordTokenData[],
    startMs: number,
    endMs: number,
  ): WordTokenData[] {
    if (words.length === 0) return words;
    const totalDuration = Math.max(endMs - startMs, words.length * 200);
    const totalChars = words.reduce((sum, w) => sum + w.text.length, 0) || 1;
    let currentStart = startMs;

    return words.map((w, idx) => {
      const wordDuration = Math.round(totalDuration * (w.text.length / totalChars));
      const wordEnd =
        idx === words.length - 1 ? endMs : Math.min(endMs, currentStart + wordDuration);
      const updated = { ...w, startMs: currentStart, endMs: wordEnd };
      currentStart = wordEnd;
      return updated;
    });
  }

  private resolveEffectiveEndMs(rawLine: LyricaLineItem): number | null {
    if (rawLine.end_time === undefined || rawLine.end_time === null) return null;
    if (rawLine.start_time === undefined || rawLine.start_time === null) return rawLine.end_time;
    const maxDuration = Math.max(7500, Math.round(this.estimateLineDurationMs(rawLine.text) * 1.4));
    return Math.min(rawLine.end_time, rawLine.start_time + maxDuration);
  }

  private estimateLineDurationMs(text: string): number {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const chars = words.reduce((sum, w) => sum + w.length, 0);
    return Math.min(6500, Math.max(1800, words.length * 480 + chars * 45));
  }

  private parseLrcString(lrc: string): LyricaLineItem[] {
    const rawLines = lrc.split(/\r?\n/);
    const parsed: { time: number; text: string; explicitEnd?: number }[] = [];

    for (const line of rawLines) {
      const match = line.match(/\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\](.*)/);
      if (!match) continue;
      const min = Number.parseInt(match[1], 10);
      const sec = Number.parseInt(match[2], 10);
      const ms = Number.parseInt((match[3] ?? "0").padEnd(3, "0"), 10);
      const time = (min * 60 + sec) * 1000 + ms;
      const text = match[4].trim();
      if (text) {
        parsed.push({ time, text });
      } else if (parsed.length > 0 && parsed[parsed.length - 1].explicitEnd === undefined) {
        parsed[parsed.length - 1].explicitEnd = time;
      }
    }

    return parsed.map((item, idx) => {
      const nextTime = item.explicitEnd ?? parsed[idx + 1]?.time ?? item.time + 4000;
      const cappedEnd = Math.min(nextTime, item.time + this.estimateLineDurationMs(item.text));
      return {
        id: `lrc_${idx}`,
        text: item.text,
        start_time: item.time,
        end_time: cappedEnd,
      };
    });
  }

  private splitRomanized(romanized?: string): string[] {
    if (!romanized) return [];
    return romanized
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
  }
}
