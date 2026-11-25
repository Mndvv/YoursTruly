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

    const isShortTitle = cleanTitle.length <= 10 || cleanTitle.split(/\s+/).length <= 2;
    const queries = cleanArtist
      ? [
          `${cleanArtist} ${cleanTitle} instrumental`,
          `${cleanArtist} ${cleanTitle} off vocal`,
          `${cleanArtist} ${cleanTitle} karaoke`,
        ]
      : [];

    if (!isShortTitle || !cleanArtist) {
      queries.push(`${cleanTitle} instrumental`, `${cleanTitle} off vocal`);
    }

    const allResults = await this.executeQueries(queries);
    const scored = this.scoreAndDeduplicate(allResults, cleanArtist, targetDurationSec);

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
    targetDurationSec?: number,
  ): InstrumentalCandidateDto[] {
    const seen = new Set<string>();
    const scored: InstrumentalCandidateDto[] = [];

    for (const item of items) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);

      const score = this.calculateScore(item, cleanArtist, targetDurationSec);
      if (score > 0) {
        scored.push({ ...item, score });
      }
    }

    return scored.sort((a, b) => b.score - a.score);
  }

  private calculateScore(
    item: YouTubeSearchResultDto,
    cleanArtist: string,
    targetSec?: number,
  ): number {
    const title = item.title.toLowerCase();
    const baseScore = this.getTitleRelevanceScore(title, item.channel.toLowerCase());
    if (baseScore <= 0) return 0;

    const penalty = this.getCoverPenalty(title);
    const durationScore = this.getDurationScore(item.duration, targetSec);
    const artistScore = this.getArtistScore(item, cleanArtist);

    return Math.max(0, baseScore - penalty + durationScore + artistScore);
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

    return -60;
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

  private getCoverPenalty(title: string): number {
    return /\b(vocal cover|cover|remix|acoustic cover|reaction|live)\b/i.test(title) ? 40 : 0;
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
    if (parts.some(Number.isNaN)) return 0;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return 0;
  }
}
