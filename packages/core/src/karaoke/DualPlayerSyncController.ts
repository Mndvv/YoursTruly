/**
 * DualPlayerSyncController
 *
 * Keeps two YouTube players in lock-step for client-side vocal stripping:
 * - Smooth 160ms volume crossfade (eliminates hard-cut clicks/tics).
 * - PlaybackRate micro-nudging (0.95x / 1.05x) for moderate drift (120–1200ms)
 *   so YouTube never drops audio frames with mid-song seekTo() stutters.
 * - Hard seekTo() only when drift exceeds 1200ms (e.g. user scrub).
 */

export interface PlayerHandle {
  getTimeMs: () => number;
  seekTo: (seconds: number) => void;
  setVolume: (volume: number) => void;
  setPlaybackRate: (rate: number) => void;
}

const SYNC_INTERVAL_MS = 2000;
const SOFT_DRIFT_MS = 120;
const HARD_DRIFT_MS = 1200;
const FADE_DURATION_MS = 160;
const FADE_STEP_MS = 20;

export class DualPlayerSyncController {
  private syncTimer: ReturnType<typeof setInterval> | null = null;
  private fadeTimer: ReturnType<typeof setInterval> | null = null;
  private primary: PlayerHandle | null = null;
  private secondary: PlayerHandle | null = null;
  private startMs = 0;
  private onFailed: (() => void) | null = null;
  private currentPrimaryVol = 100;
  private currentSecondaryVol = 0;
  private targetPrimaryVol = 100;
  private targetSecondaryVol = 0;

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
    this.primary.setVolume(this.targetPrimaryVol);
    this.secondary.setVolume(this.targetSecondaryVol);
    const initialDriftMs = Math.abs(this.primary.getTimeMs() - this.secondary.getTimeMs());
    if (initialDriftMs > 300) {
      this.secondary.seekTo(this.primary.getTimeMs() / 1000);
    }
    this.startSyncLoop();
  }

  detach(): void {
    this.stopSyncLoop();
    this.stopFadeLoop();
    this.secondary?.setPlaybackRate(1.0);
    this.primary = null;
    this.secondary = null;
    this.onFailed = null;
  }

  applyVolumes(primaryVol: number, secondaryVol: number): void {
    if (primaryVol === this.targetPrimaryVol && secondaryVol === this.targetSecondaryVol) return;
    this.targetPrimaryVol = primaryVol;
    this.targetSecondaryVol = secondaryVol;
    this.startCrossfade();
  }

  notifySecondaryFailed(): void {
    this.stopSyncLoop();
    this.stopFadeLoop();
    this.onFailed?.();
  }

  private startCrossfade(): void {
    this.stopFadeLoop();
    if (!this.primary || !this.secondary) {
      this.currentPrimaryVol = this.targetPrimaryVol;
      this.currentSecondaryVol = this.targetSecondaryVol;
      return;
    }
    const totalSteps = Math.max(1, Math.round(FADE_DURATION_MS / FADE_STEP_MS));
    const startP = this.currentPrimaryVol;
    const startS = this.currentSecondaryVol;
    let step = 0;

    this.fadeTimer = setInterval(() => {
      step += 1;
      const t = Math.min(1, step / totalSteps);
      this.currentPrimaryVol = Math.round(startP + (this.targetPrimaryVol - startP) * t);
      this.currentSecondaryVol = Math.round(startS + (this.targetSecondaryVol - startS) * t);
      this.primary?.setVolume(this.currentPrimaryVol);
      this.secondary?.setVolume(this.currentSecondaryVol);
      if (t >= 1) this.stopFadeLoop();
    }, FADE_STEP_MS);
  }

  private startSyncLoop(): void {
    this.stopSyncLoop();
    this.syncTimer = setInterval(() => this.correctDrift(), SYNC_INTERVAL_MS);
  }

  private stopSyncLoop(): void {
    if (this.syncTimer !== null) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
  }

  private stopFadeLoop(): void {
    if (this.fadeTimer !== null) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private correctDrift(): void {
    if (!this.primary || !this.secondary) return;
    const primaryRelMs = this.primary.getTimeMs() - this.startMs;
    const secondaryRelMs = this.secondary.getTimeMs() - this.startMs;
    const diffMs = primaryRelMs - secondaryRelMs;
    const absDiff = Math.abs(diffMs);

    if (absDiff > HARD_DRIFT_MS) {
      this.secondary.setPlaybackRate(1.0);
      this.secondary.seekTo((this.startMs + primaryRelMs) / 1000);
      return;
    }
    if (absDiff > SOFT_DRIFT_MS) {
      this.secondary.setPlaybackRate(diffMs > 0 ? 1.05 : 0.95);
      return;
    }
    this.secondary.setPlaybackRate(1.0);
  }
}
