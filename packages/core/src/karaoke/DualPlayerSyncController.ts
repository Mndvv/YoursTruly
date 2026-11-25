/**
 * DualPlayerSyncController
 *
 * Keeps two YouTube players in lock-step for client-side vocal stripping:
 * - Primary: original artist video
 * - Secondary: clean instrumental video
 *
 * Both play simultaneously at the same position. Volume crossfades between
 * them per duet singer turn — primary at 100 during artist lines, secondary
 * at 100 during user lines. Neither player is ever destroyed; we just swap
 * which one the listener hears.
 *
 * Drift correction: every SYNC_INTERVAL_MS, if the two players diverge by
 * more than DRIFT_THRESHOLD_MS, the secondary is seeked to match the primary.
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

  attach(primary: PlayerHandle, secondary: PlayerHandle): void {
    this.primary = primary;
    this.secondary = secondary;
    this.startSyncLoop();
  }

  detach(): void {
    this.stopSyncLoop();
    this.primary = null;
    this.secondary = null;
  }

  applyVolumes(primaryVol: number, secondaryVol: number): void {
    this.primary?.setVolume(primaryVol);
    this.secondary?.setVolume(secondaryVol);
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
    const primaryMs = this.primary.getTimeMs();
    const secondaryMs = this.secondary.getTimeMs();
    if (Math.abs(primaryMs - secondaryMs) > DRIFT_THRESHOLD_MS) {
      this.secondary.seekTo(primaryMs / 1000);
    }
  }
}
