import type { YouTubeSearchResultDto } from "@yourstruly/contracts";
import type { IYouTubeGateway } from "../gateways/IYouTubeGateway";

export interface InstrumentalCandidateDto extends YouTubeSearchResultDto {
  score: number;
  matchReason?: string;
}

export interface InstrumentalDiscoveryResult {
  bestMatch: InstrumentalCandidateDto | null;
  candidates: InstrumentalCandidateDto[];
}

export class InstrumentalFinderService {
  private readonly gateway: IYouTubeGateway;

  constructor(gateway: IYouTubeGateway) {
    this.gateway = gateway;
  }

  public async findInstrumental(
    title: string,
    artist: string,
    targetDurationSec?: number,
  ): Promise<InstrumentalDiscoveryResult> {
    const cleanTitle = title.trim();
    const cleanArtist = artist.trim();
    if (!cleanTitle) return { bestMatch: null, candidates: [] };

    const queries = cleanArtist
      ? [
          `${cleanArtist} ${cleanTitle} instrumental`,
          `${cleanArtist} ${cleanTitle} off vocal`,
          `${cleanArtist} ${cleanTitle} karaoke`,
          `${cleanTitle} instrumental`,
        ]
      : [`${cleanTitle} instrumental`, `${cleanTitle} off vocal`];

    const allResults = await this.executeQueries(queries);
    const scored = this.scoreAndDeduplicate(allResults, cleanArtist, cleanTitle, targetDurationSec);

    return {
      bestMatch: scored.length > 0 && scored[0].score >= 30 ? scored[0] : null,
      candidates: scored.slice(0, 8),
    };
  }

  private async executeQueries(queries: string[]): Promise<YouTubeSearchResultDto[]> {
    const list: YouTubeSearchResultDto[] = [];
    for (const q of queries) {
      try {
        const results = await this.gateway.search(q, 6);
        list.push(...results);
        if (list.length >= 8) break;
      } catch (_) {}
    }
    return list;
  }

  private scoreAndDeduplicate(
    items: YouTubeSearchResultDto[],
    cleanArtist: string,
    cleanTitle: string,
    targetDurationSec?: number,
  ): InstrumentalCandidateDto[] {
    const seen = new Set<string>();
    const scored: InstrumentalCandidateDto[] = [];

    for (const item of items) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);

      const score = this.calculateScore(item, cleanArtist, cleanTitle, targetDurationSec);
      if (score > 0) {
        scored.push({ ...item, score });
      }
    }

    return scored.sort((a, b) => b.score - a.score);
  }

  private calculateScore(
    item: YouTubeSearchResultDto,
    cleanArtist: string,
    cleanTitle: string,
    targetSec?: number,
  ): number {
    const title = item.title.toLowerCase();
    const baseScore = this.getTitleRelevanceScore(title, item.channel.toLowerCase());
    if (baseScore <= 0) return 0;

    if (!this.matchesSongTitle(title, cleanTitle)) return 0;

    const penalty = this.getCoverPenalty(title, cleanTitle.toLowerCase());
    const durationScore = this.getDurationScore(item.duration, targetSec);
    const artistScore = this.getArtistScore(item, cleanArtist);

    return Math.max(0, baseScore + 50 - penalty + durationScore + artistScore);
  }

  private matchesSongTitle(candidateTitle: string, cleanTitle: string): boolean {
    const normalizedTarget = cleanTitle
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!normalizedTarget) return false;

    const normalizedCandidate = candidateTitle
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (normalizedCandidate.includes(normalizedTarget)) return true;

    const words = normalizedTarget.split(" ").filter((w) => w.length > 1);
    if (words.length === 0) return normalizedCandidate.includes(normalizedTarget);
    const matched = words.filter((w) => normalizedCandidate.includes(w));
    return matched.length >= Math.ceil(words.length * 0.75);
  }

  private getArtistScore(item: YouTubeSearchResultDto, cleanArtist: string): number {
    if (!cleanArtist) return 0;
    const lowerArtist = cleanArtist.toLowerCase();
    const title = item.title.toLowerCase();
    const channel = item.channel.toLowerCase();

    if (title.includes(lowerArtist) || channel.includes(lowerArtist)) {
      return 60;
    }

    const artistWords = lowerArtist.split(/\s+/).filter((w) => w.length > 2);
    if (
      artistWords.length > 0 &&
      artistWords.every((w) => title.includes(w) || channel.includes(w))
    ) {
      return 60;
    }
    if (artistWords.some((w) => title.includes(w) || channel.includes(w))) {
      return 30;
    }

    return -30;
  }

  private getTitleRelevanceScore(title: string, channel: string): number {
    let score = 0;
    if (title.includes("instrumental") || title.includes("off vocal")) score += 50;
    else if (title.includes("karaoke") || title.includes("backing track")) score += 40;
    else return 0;

    if (title.includes("official") || channel.includes("karaoke")) {
      score += 15;
    }
    return score;
  }

  private getCoverPenalty(title: string, originalTitle: string): number {
    if (/\b(vocal cover|cover|remix|acoustic cover|reaction|live)\b/i.test(title)) {
      return 45;
    }
    const variants = [
      "acoustic",
      "piano",
      "lofi",
      "lo-fi",
      "slowed",
      "reverb",
      "nightcore",
      "8-bit",
      "sped up",
      "orchestral",
      "music box",
    ];
    const hasMismatchVariant = variants.some(
      (v) => title.includes(v) && !originalTitle.includes(v),
    );
    return hasMismatchVariant ? 40 : 0;
  }

  private getDurationScore(duration?: string, targetSec?: number): number {
    if (!targetSec || !duration) return 0;
    const durSec = this.parseDurationSeconds(duration);
    if (durSec <= 0) return 0;

    const diff = Math.abs(durSec - targetSec);
    if (diff <= 2) return 35;
    if (diff <= 6) return 20;
    if (diff > 15) return -30;
    return 0;
  }

  private parseDurationSeconds(duration: string): number {
    const parts = duration.split(":").map(Number);
    if (parts.length > 3 || parts.some(Number.isNaN)) return 0;
    return parts.reduce((total, part) => total * 60 + part, 0);
  }
}
