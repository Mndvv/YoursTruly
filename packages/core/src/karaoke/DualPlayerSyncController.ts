/**
 * DualPlayerSyncController
 *
 * Keeps two YouTube players in lock-step for client-side vocal stripping.
 * Both play simultaneously. Volume crossfades between them per duet turn.
 *
 * Drift correction: every SYNC_INTERVAL_MS, if the two players diverge by
 * more than DRIFT_THRESHOLD_MS, the secondary is seeked to match the primary.
 * Both players share the same `startMs` anchor, so we track *relative offset*
 * from that anchor — this handles instrumentals with different total durations
 * correctly as long as the song window itself is the same length.
 *
 * Failure safety: if the secondary player fires an error (wrong video,
 * embedding blocked, etc.), `onSecondaryFailed` is called so the caller can
 * switch to single-player fallback mode.
 */

export interface PlayerHandle {
  getTimeMs: () => number;
  seekTo: (seconds: number) => void;
  setVolume: (volume: number) => void;
}

const SYNC_INTERVAL_MS = 3000;
const DRIFT_THRESHOLD_MS = 350;

export class DualPlayerSyncController {
  private timer: ReturnType<typeof setInterval> | null = null;
  private primary: PlayerHandle | null = null;
  private secondary: PlayerHandle | null = null;
  private startMs = 0;
  private onFailed: (() => void) | null = null;

  attach(
    primary: PlayerHandle,
    secondary: PlayerHandle,
    startMs: number,
    onSecondaryFailed: () => void,
  ): void {
    this.primary = primary;
    this.secondary = secondary;
    this.startMs = startMs;
    this.onFailed = onSecondaryFailed;
    this.startSyncLoop();
  }

  detach(): void {
    this.stopSyncLoop();
    this.primary = null;
    this.secondary = null;
    this.onFailed = null;
  }

  applyVolumes(primaryVol: number, secondaryVol: number): void {
    this.primary?.setVolume(primaryVol);
    this.secondary?.setVolume(secondaryVol);
  }

  notifySecondaryFailed(): void {
    this.stopSyncLoop();
    this.onFailed?.();
  }

  private startSyncLoop(): void {
    this.stopSyncLoop();
    this.timer = setInterval(() => this.correctDrift(), SYNC_INTERVAL_MS);
  }

  private stopSyncLoop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private correctDrift(): void {
    if (!this.primary || !this.secondary) return;
    const primaryRelMs = this.primary.getTimeMs() - this.startMs;
    const secondaryRelMs = this.secondary.getTimeMs() - this.startMs;
    if (Math.abs(primaryRelMs - secondaryRelMs) > DRIFT_THRESHOLD_MS) {
      const targetSec = (this.startMs + primaryRelMs) / 1000;
      this.secondary.seekTo(targetSec);
    }
  }
}
