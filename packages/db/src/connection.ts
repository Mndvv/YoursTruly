import { Database } from "bun:sqlite";
import { existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { drizzle } from "drizzle-orm/bun-sqlite";

export function createSqliteDb(databasePath = ":memory:") {
  if (databasePath !== ":memory:") {
    const dir = dirname(databasePath);
    if (dir && !existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
  }

  const sqlite = new Database(databasePath);
  sqlite.run("PRAGMA busy_timeout = 5000;");
  try {
    sqlite.run("PRAGMA journal_mode = WAL;");
  } catch {
    // Fall back to rollback journal when WAL shared-memory fails (e.g. SQLITE_IOERR_SHMSIZE in containers).
    sqlite.run("PRAGMA journal_mode = DELETE;");
  }
  sqlite.run("PRAGMA foreign_keys = ON;");

  // Auto-init schema if not present
  sqlite.run(`
    CREATE TABLE IF NOT EXISTS songs (
      id TEXT PRIMARY KEY,
      youtube_id TEXT NOT NULL,
      instrumental_youtube_id TEXT,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      language_code TEXT NOT NULL DEFAULT 'en',
      video_start_ms INTEGER NOT NULL DEFAULT 0,
      video_end_ms INTEGER,
      global_offset_ms INTEGER NOT NULL DEFAULT 0,
      lyrics_data TEXT NOT NULL,
      edit_token_hash TEXT NOT NULL,
      play_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  try {
    sqlite.run("ALTER TABLE songs ADD COLUMN instrumental_youtube_id TEXT;");
  } catch {
    // Column already exists on databases created before instrumentals shipped.
  }

  sqlite.run(`
    CREATE TABLE IF NOT EXISTS song_revisions (
      id TEXT PRIMARY KEY,
      song_id TEXT NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
      lyrics_data_snapshot TEXT NOT NULL,
      change_note TEXT,
      created_at TEXT NOT NULL
    );
  `);

  return drizzle(sqlite);
}
