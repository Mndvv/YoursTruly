import {
  type CatalogueExportDto,
  type CatalogueImportResultDto,
  type CreateSongDto,
  type SongCreatedResponseDto,
  type SongDetailDto,
  SongDetailDtoSchema,
  type SongSummaryDto,
  type UpdateSongDto,
} from "@yourstruly/contracts";
import { LineSyncedLyricaStrategy, YouTubeTitleCleaner } from "@yourstruly/core";
import type { ISongRepository } from "@yourstruly/db";
import type { InstrumentalFinderService } from "./InstrumentalFinderService";
import { TokenHashService } from "./TokenHashService";

export class SongService {
  private readonly songRepo: ISongRepository;
  private readonly tokenService: TokenHashService;
  private readonly instrumentalFinder?: InstrumentalFinderService;
  private readonly titleCleaner = new YouTubeTitleCleaner();

  constructor(
    songRepo: ISongRepository,
    tokenService?: TokenHashService,
    instrumentalFinder?: InstrumentalFinderService,
  ) {
    this.songRepo = songRepo;
    this.tokenService = tokenService ?? new TokenHashService();
    this.instrumentalFinder = instrumentalFinder;
  }

  public async getSong(id: string): Promise<SongDetailDto | null> {
    const song = await this.songRepo.findById(id);
    if (!song) return null;

    if (!song.instrumentalYoutubeId && this.instrumentalFinder) {
      await this.tryResolveInstrumental(song);
    }

    return {
      ...song,
      lyricsData: LineSyncedLyricaStrategy.sanitizeLineSyncedData(song.lyricsData),
    };
  }

  public async listSongs(limit = 50, offset = 0): Promise<SongSummaryDto[]> {
    return this.songRepo.findAll(limit, offset);
  }

  public async createSong(dto: CreateSongDto): Promise<SongCreatedResponseDto> {
    if (!dto.instrumentalYoutubeId && this.instrumentalFinder) {
      const match = await this.searchInstrumental(
        dto.title,
        dto.artist,
        dto.videoStartMs,
        dto.videoEndMs,
      );
      if (match) dto.instrumentalYoutubeId = match;
    }

    const rawToken = this.tokenService.generateToken();
    const tokenHash = this.tokenService.hashToken(rawToken);

    const { song } = await this.songRepo.create(dto, tokenHash);
    return {
      song,
      editToken: rawToken,
    };
  }

  public async updateSong(id: string, dto: UpdateSongDto): Promise<SongDetailDto> {
    const expectedHash = await this.songRepo.getEditTokenHash(id);
    if (!expectedHash) {
      throw new Error("Song not found");
    }

    const isValid = this.tokenService.verifyToken(dto.editToken, expectedHash);
    if (!isValid) {
      throw new Error("Unauthorized: Invalid edit token");
    }

    return this.songRepo.update(id, dto);
  }

  public async recordPlay(id: string): Promise<void> {
    await this.songRepo.incrementPlayCount(id);
  }

  public async deleteSong(id: string, editToken?: string): Promise<boolean> {
    const expectedHash = await this.songRepo.getEditTokenHash(id);
    if (!expectedHash) {
      throw new Error("Song not found");
    }

    if (editToken) {
      const isValid = this.tokenService.verifyToken(editToken, expectedHash);
      if (!isValid) {
        throw new Error("Unauthorized: Invalid edit token");
      }
    }

    return this.songRepo.delete(id);
  }

  public async exportCatalogue(): Promise<CatalogueExportDto> {
    const songs = await this.songRepo.exportAll();
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      songs,
    };
  }

  public async importCatalogue(payload: unknown): Promise<CatalogueImportResultDto> {
    const rawList = Array.isArray(payload) ? payload : (payload as { songs?: unknown[] })?.songs;
    if (!Array.isArray(rawList)) {
      throw new Error("Expected an array of songs or { songs: [...] }");
    }

    let importedCount = 0;
    let skippedCount = 0;
    const errors: string[] = [];

    for (const item of rawList) {
      const parsed = SongDetailDtoSchema.safeParse(item);
      if (!parsed.success) {
        errors.push(`Validation failed for ${(item as { title?: string })?.title ?? "item"}`);
        skippedCount++;
        continue;
      }
      const token = this.tokenService.generateToken();
      const hash = this.tokenService.hashToken(token);
      await this.songRepo.upsert(parsed.data, hash);
      importedCount++;
    }

    return { importedCount, skippedCount, errors };
  }

  public async backfillInstrumentals(): Promise<{ updated: number; total: number }> {
    if (!this.instrumentalFinder) return { updated: 0, total: 0 };
    const songs = await this.songRepo.exportAll();
    const missing = songs.filter((s) => !s.instrumentalYoutubeId);
    let updated = 0;

    for (const song of missing) {
      const resolved = await this.tryResolveInstrumental(song);
      if (resolved) updated++;
    }

    return { updated, total: missing.length };
  }

  private async tryResolveInstrumental(song: SongDetailDto): Promise<boolean> {
    if (!this.instrumentalFinder) return false;
    try {
      const match = await this.searchInstrumental(
        song.title,
        song.artist,
        song.videoStartMs,
        song.videoEndMs,
      );
      if (match) {
        await this.songRepo.setInstrumental(song.id, match);
        song.instrumentalYoutubeId = match;
        return true;
      }
    } catch {
      // Discovery is best-effort: a failed lookup must not break playback.
    }
    return false;
  }

  private async searchInstrumental(
    title: string,
    artist: string,
    startMs = 0,
    endMs?: number | null,
  ): Promise<string | null> {
    if (!this.instrumentalFinder) return null;
    const clean = this.titleCleaner.clean(title, artist);
    const searchTitle = clean.song || title;
    const searchArtist = clean.artist || artist;
    const targetSec = endMs && startMs ? Math.round((endMs - startMs) / 1000) : undefined;
    const result = await this.instrumentalFinder.findInstrumental(
      searchTitle,
      searchArtist,
      targetSec,
    );
    return result.bestMatch?.id ?? null;
  }
}
