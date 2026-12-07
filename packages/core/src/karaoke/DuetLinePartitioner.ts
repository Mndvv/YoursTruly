import type { LyricLineData } from "@yourstruly/contracts";

export type SingerAssignment = 1 | 2 | "both";

export interface DuetPartitionOptions {
  /** Target player (Singer 2) stage share from 0 (sing-along) to 100 (full solo). */
  participation?: number;
}

const SECTION_GAP_MS = 1500;
const MAX_SECTION_LINES = 4;

export class DuetLinePartitioner {
  public partition(lines: LyricLineData[], options: DuetPartitionOptions = {}): LyricLineData[] {
    if (lines.length === 0) return [];
    const participation = Math.max(0, Math.min(100, options.participation ?? 50));
    const withTags = this.extractExplicitTags(lines);

    if (participation === 0) {
      return withTags.map((line) => ({ ...line, singer: "both" }));
    }
    if (participation === 100) {
      return withTags.map((line) => ({ ...line, singer: 2 }));
    }
    if (withTags.some((l) => l.singer !== undefined)) {
      return this.fillMissingTaggedLines(withTags);
    }
    if (withTags.length === 1) {
      return [{ ...withTags[0], singer: "both" }];
    }

    return this.autoPartitionAdaptive(withTags, participation / 100);
  }

  private extractExplicitTags(lines: LyricLineData[]): LyricLineData[] {
    return lines.map((line) => {
      if (line.singer) return line;
      const parsed = this.parseSingerTag(line.text);
      if (!parsed) return line;
      return { ...line, text: parsed.cleanText, singer: parsed.singer };
    });
  }

  private parseSingerTag(text: string): { cleanText: string; singer: SingerAssignment } | null {
    const bothMatch = text.match(/^\s*\[(?:both|all|1\s*[+&]\s*2)\]\s*(.*)$/i);
    if (bothMatch) return { cleanText: bothMatch[1].trim(), singer: "both" };

    const s1Match = text.match(/^\s*\[(?:singer\s*1|s1|1|player\s*1)\]\s*(.*)$/i);
    if (s1Match) return { cleanText: s1Match[1].trim(), singer: 1 };

    const s2Match = text.match(/^\s*\[(?:singer\s*2|s2|2|player\s*2)\]\s*(.*)$/i);
    if (s2Match) return { cleanText: s2Match[1].trim(), singer: 2 };

    return null;
  }

  private fillMissingTaggedLines(lines: LyricLineData[]): LyricLineData[] {
    let currentSinger: SingerAssignment = 1;
    return lines.map((line) => {
      if (line.singer) {
        currentSinger = line.singer;
        return line;
      }
      return { ...line, singer: currentSinger };
    });
  }

  private autoPartitionAdaptive(lines: LyricLineData[], targetShare: number): LyricLineData[] {
    const chorusLines = this.identifyRepeatedLines(lines);
    const sections = this.splitIntoSections(lines, chorusLines);
    const result: LyricLineData[] = [];
    let artistMs = 0;
    let playerMs = 0;
    let chorusCount = 0;
    let lastLead: 1 | 2 = 2;

    for (const section of sections) {
      const isChorus = section.every((l) => chorusLines.has(this.normalize(l.text)));
      if (isChorus) chorusCount += 1;

      if (isChorus && chorusCount >= 2) {
        result.push(...section.map((line) => ({ ...line, singer: "both" as const })));
        continue;
      }

      const lead = this.pickSectionLead(artistMs, playerMs, targetShare, lastLead);
      lastLead = lead;
      const assigned = this.assignSectionWithCallResponse(section, lead);
      for (const line of assigned) {
        if (line.singer === 2) playerMs += this.lineWeightMs(line);
        else artistMs += this.lineWeightMs(line);
      }
      result.push(...assigned);
    }

    return result;
  }

  private splitIntoSections(lines: LyricLineData[], chorusLines: Set<string>): LyricLineData[][] {
    const sections: LyricLineData[][] = [];
    let current: LyricLineData[] = [];

    for (const line of lines) {
      const prev = current[current.length - 1];
      const gapMs = prev ? line.startMs - prev.endMs : 0;
      const prevChorus = prev ? chorusLines.has(this.normalize(prev.text)) : false;
      const currChorus = chorusLines.has(this.normalize(line.text));

      const shouldSplit =
        current.length >= MAX_SECTION_LINES ||
        (prev !== undefined && gapMs >= SECTION_GAP_MS) ||
        (prev !== undefined && prevChorus !== currChorus);

      if (shouldSplit && current.length > 0) {
        sections.push(current);
        current = [];
      }
      current.push(line);
    }

    if (current.length > 0) sections.push(current);
    return sections;
  }

  private pickSectionLead(
    artistMs: number,
    playerMs: number,
    targetShare: number,
    lastLead: 1 | 2,
  ): 1 | 2 {
    const total = artistMs + playerMs;
    if (total === 0) return targetShare >= 0.7 ? 2 : 1;

    const currentShare = playerMs / total;
    const diff = targetShare - currentShare;
    if (diff > 0.06) return 2;
    if (diff < -0.06) return 1;
    return lastLead === 1 ? 2 : 1;
  }

  private assignSectionWithCallResponse(section: LyricLineData[], lead: 1 | 2): LyricLineData[] {
    const other: 1 | 2 = lead === 1 ? 2 : 1;
    const out: LyricLineData[] = [];

    for (let i = 0; i < section.length; i++) {
      const line = section[i];
      const prev = section[i - 1];
      const isAnswer = prev !== undefined && /\?\s*$/.test(prev.text);
      const isEcho = prev !== undefined && this.isShortEcho(line.text, prev.text);
      const singer = isAnswer || isEcho ? other : lead;
      out.push({ ...line, singer });
    }

    return out;
  }

  private isShortEcho(text: string, prevText: string): boolean {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const prevWords = prevText.trim().split(/\s+/).filter(Boolean);
    if (prevWords.length < 5) return false;
    return words.length <= 3 || /^\s*\(.*\)\s*$/.test(text);
  }

  private lineWeightMs(line: LyricLineData): number {
    return Math.max(1000, line.endMs - line.startMs);
  }

  private identifyRepeatedLines(lines: LyricLineData[]): Set<string> {
    const counts = new Map<string, number>();
    for (const l of lines) {
      const norm = this.normalize(l.text);
      if (norm.length > 3) counts.set(norm, (counts.get(norm) ?? 0) + 1);
    }

    const repeated = new Set<string>();
    for (const [text, count] of counts.entries()) {
      if (count >= 2) repeated.add(text);
    }
    return repeated;
  }

  private normalize(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]/gu, "")
      .trim();
  }
}
