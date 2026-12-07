import { randomUUID } from "node:crypto";
import type {
  CreateSongDto,
  LyricsData,
  SongDetailDto,
  SongSummaryDto,
  UpdateSongDto,
} from "@yourstruly/contracts";
import { desc, eq, sql } from "drizzle-orm";
import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import { type SongRow, songRevisionsTable, songsTable } from "../schema.sqlite";
import type { ISongRepository } from "./ISongRepository";

export class SqliteSongRepository implements ISongRepository {
  private readonly db: BunSQLiteDatabase;

  constructor(db: BunSQLiteDatabase) {
    this.db = db;
  }

  public async findById(id: string): Promise<SongDetailDto | null> {
    const rows = this.db.select().from(songsTable).where(eq(songsTable.id, id)).all();
    return rows.length > 0 ? this.mapToDetailDto(rows[0]) : null;
  }

  public async findAll(limit = 50, offset = 0): Promise<SongSummaryDto[]> {
    const rows = this.db
      .select()
      .from(songsTable)
      .orderBy(desc(songsTable.createdAt))
      .limit(limit)
      .offset(offset)
      .all();

    return rows.map((r) => this.mapToSummaryDto(r));
  }

  public async exportAll(): Promise<SongDetailDto[]> {
    const rows = this.db.select().from(songsTable).orderBy(desc(songsTable.createdAt)).all();
    return rows.map((r) => this.mapToDetailDto(r));
  }

  public async create(
    dto: CreateSongDto,
    editTokenHash: string,
  ): Promise<{ song: SongDetailDto; id: string }> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const lyricsJson = JSON.stringify(dto.lyricsData);

    this.db
      .insert(songsTable)
      .values({
        id,
        youtubeId: dto.youtubeId,
        instrumentalYoutubeId: dto.instrumentalYoutubeId ?? null,
        title: dto.title,
        artist: dto.artist,
        languageCode: dto.languageCode,
        videoStartMs: dto.videoStartMs ?? 0,
        videoEndMs: dto.videoEndMs ?? null,
        globalOffsetMs: dto.globalOffsetMs ?? 0,
        lyricsDataJson: lyricsJson,
        editTokenHash,
        playCount: 0,
        createdAt: now,
        updatedAt: now,
      })
      .run();

    const created = await this.findById(id);
    if (!created) throw new Error("Failed to retrieve created song");
    return { song: created, id };
  }

  public async update(id: string, dto: UpdateSongDto): Promise<SongDetailDto> {
    const existing = await this.findById(id);
    if (!existing) throw new Error(`Song not found: ${id}`);

    const now = new Date().toISOString();
    const updateValues: Partial<SongRow> = { updatedAt: now };

    if (dto.title) updateValues.title = dto.title;
    if (dto.artist) updateValues.artist = dto.artist;
    if (dto.instrumentalYoutubeId !== undefined) {
      updateValues.instrumentalYoutubeId = dto.instrumentalYoutubeId;
    }
    if (dto.languageCode) updateValues.languageCode = dto.languageCode;
    if (dto.videoStartMs !== undefined) updateValues.videoStartMs = dto.videoStartMs;
    if (dto.videoEndMs !== undefined) updateValues.videoEndMs = dto.videoEndMs;
    if (dto.globalOffsetMs !== undefined) updateValues.globalOffsetMs = dto.globalOffsetMs;

    if (dto.lyricsData) {
      updateValues.lyricsDataJson = JSON.stringify(dto.lyricsData);
      this.db
        .insert(songRevisionsTable)
        .values({
          id: randomUUID(),
          songId: id,
          lyricsDataSnapshot: updateValues.lyricsDataJson,
          changeNote: dto.changeNote ?? "Lyrics updated",
          createdAt: now,
        })
        .run();
    }

    this.db.update(songsTable).set(updateValues).where(eq(songsTable.id, id)).run();

    const updated = await this.findById(id);
    if (!updated) throw new Error("Failed to retrieve updated song");
    return updated;
  }

  public async upsert(song: SongDetailDto, editTokenHash: string): Promise<void> {
    const existing = await this.findById(song.id);
    const now = new Date().toISOString();
    const common = {
      youtubeId: song.youtubeId,
      instrumentalYoutubeId: song.instrumentalYoutubeId ?? null,
      title: song.title,
      artist: song.artist,
      languageCode: song.languageCode,
      videoStartMs: song.videoStartMs ?? 0,
      videoEndMs: song.videoEndMs ?? null,
      globalOffsetMs: song.globalOffsetMs ?? 0,
      lyricsDataJson: JSON.stringify(song.lyricsData),
      updatedAt: now,
    };
    if (existing) {
      this.db.update(songsTable).set(common).where(eq(songsTable.id, song.id)).run();
    } else {
      this.db
        .insert(songsTable)
        .values({
          ...common,
          id: song.id,
          editTokenHash,
          playCount: song.playCount ?? 0,
          createdAt: song.createdAt ?? now,
        })
        .run();
    }
  }

  public async incrementPlayCount(id: string): Promise<void> {
    this.db
      .update(songsTable)
      .set({ playCount: sql`${songsTable.playCount} + 1` })
      .where(eq(songsTable.id, id))
      .run();
  }

  public async setInstrumental(
    id: string,
    instrumentalYoutubeId: string | null,
  ): Promise<void> {
    const now = new Date().toISOString();
    this.db
      .update(songsTable)
      .set({ instrumentalYoutubeId, updatedAt: now })
      .where(eq(songsTable.id, id))
      .run();
  }

  public async getEditTokenHash(id: string): Promise<string | null> {
    const rows = this.db
      .select({ hash: songsTable.editTokenHash })
      .from(songsTable)
      .where(eq(songsTable.id, id))
      .all();
    return rows[0]?.hash ?? null;
  }

  public async delete(id: string): Promise<boolean> {
    this.db.delete(songRevisionsTable).where(eq(songRevisionsTable.songId, id)).run();
    const res = this.db.delete(songsTable).where(eq(songsTable.id, id)).run();
    return Number(res.changes) > 0;
  }

  private mapToSummaryDto(row: SongRow): SongSummaryDto {
    return {
      id: row.id,
      youtubeId: row.youtubeId,
      instrumentalYoutubeId: row.instrumentalYoutubeId,
      title: row.title,
      artist: row.artist,
      languageCode: row.languageCode,
      playCount: row.playCount,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private mapToDetailDto(row: SongRow): SongDetailDto {
    return {
      ...this.mapToSummaryDto(row),
      videoStartMs: row.videoStartMs,
      videoEndMs: row.videoEndMs,
      globalOffsetMs: row.globalOffsetMs,
      lyricsData: JSON.parse(row.lyricsDataJson) as LyricsData,
    };
  }
}
