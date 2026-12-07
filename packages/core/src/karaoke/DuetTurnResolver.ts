import type { LyricLineData } from "@yourstruly/contracts";

export type DuetTrackSource = "artist" | "instrumental";

const PRE_ROLL_MS = 350;
const POST_HOLD_MS = 400;
const LONG_GAP_MS = 2500;

/**
 * Resolves which audio source ("artist" vs "instrumental") should be active
 * for Duet-with-Artist mode without flipping back to the artist track during
 * short gaps between consecutive user lines.
 */
export class DuetTurnResolver {
  resolve(
    lines: readonly LyricLineData[],
    currentTimeMs: number,
    globalOffsetMs = 0,
  ): DuetTrackSource {
    if (lines.length === 0) return "artist";
    const effectiveMs = currentTimeMs - globalOffsetMs;
    const active = this.findActiveLine(lines, effectiveMs);
    if (active) {
      return active.singer === 2 ? "instrumental" : "artist";
    }
    return this.resolveGap(lines, effectiveMs);
  }

  private findActiveLine(
    lines: readonly LyricLineData[],
    effectiveMs: number,
  ): LyricLineData | null {
    return lines.find((line) => effectiveMs >= line.startMs && effectiveMs <= line.endMs) ?? null;
  }

  private resolveGap(lines: readonly LyricLineData[], effectiveMs: number): DuetTrackSource {
    const nextIdx = lines.findIndex((l) => l.startMs > effectiveMs);
    const prev = nextIdx === -1 ? lines[lines.length - 1] : lines[nextIdx - 1];
    const next = nextIdx === -1 ? undefined : lines[nextIdx];

    if (prev?.singer === 2 && next?.singer === 2) return "instrumental";
    if (next?.singer === 2 && next.startMs - effectiveMs <= PRE_ROLL_MS) return "instrumental";
    if (prev?.singer === 2 && effectiveMs - prev.endMs <= POST_HOLD_MS) return "instrumental";
    if (!prev || !next || next.startMs - prev.endMs >= LONG_GAP_MS) return "instrumental";

    return "artist";
  }
}
