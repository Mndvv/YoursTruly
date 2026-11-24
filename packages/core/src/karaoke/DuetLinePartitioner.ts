import type { LyricLineData } from "@yourstruly/contracts";

export type SingerAssignment = 1 | 2 | "both";

export class DuetLinePartitioner {
  public partition(lines: LyricLineData[]): LyricLineData[] {
    if (lines.length === 0) return [];
    if (lines.length === 1) {
      return [{ ...lines[0], singer: "both" }];
    }

    const withTags = this.extractExplicitTags(lines);
    const hasAnyTags = withTags.some((l) => l.singer !== undefined);
    if (hasAnyTags) {
      return this.fillMissingTaggedLines(withTags);
    }

    return this.autoPartitionByStructure(withTags);
  }

  private extractExplicitTags(lines: LyricLineData[]): LyricLineData[] {
    return lines.map((line) => {
      if (line.singer) return line;
      const parsed = this.parseSingerTag(line.text);
      if (!parsed) return line;
      return {
        ...line,
        text: parsed.cleanText,
        singer: parsed.singer,
      };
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

  private autoPartitionByStructure(lines: LyricLineData[]): LyricLineData[] {
    const chorusLines = this.identifyRepeatedLines(lines);
    const result: LyricLineData[] = [];
    let activeSinger: 1 | 2 = 1;
    let linesInCurrentBlock = 0;
    const blockSize = Math.max(2, Math.min(4, Math.floor(lines.length / 6) || 2));

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const isChorus = chorusLines.has(this.normalize(line.text));

      if (isChorus) {
        result.push({ ...line, singer: "both" });
        linesInCurrentBlock = 0;
        continue;
      }

      if (linesInCurrentBlock >= blockSize) {
        activeSinger = activeSinger === 1 ? 2 : 1;
        linesInCurrentBlock = 0;
      }

      result.push({ ...line, singer: activeSinger });
      linesInCurrentBlock++;
    }

    return result;
  }

  private identifyRepeatedLines(lines: LyricLineData[]): Set<string> {
    const counts = new Map<string, number>();
    for (const l of lines) {
      const norm = this.normalize(l.text);
      if (norm.length > 3) {
        counts.set(norm, (counts.get(norm) ?? 0) + 1);
      }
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
