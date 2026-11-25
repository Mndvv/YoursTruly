export class RealtimeVocalStripperEngine {
  private audioCtx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private directGain: GainNode | null = null;
  private strippedGain: GainNode | null = null;
  private isConnected = false;
  private isStripping = false;

  public attach(mediaElement: HTMLMediaElement): boolean {
    if (typeof window === "undefined") return false;
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return false;

    try {
      this.audioCtx = new AudioContextClass();
      this.sourceNode = this.audioCtx.createMediaElementSource(mediaElement);

      // Branch 1: Direct bypass (Original vocals + instruments at full volume)
      this.directGain = this.audioCtx.createGain();
      this.directGain.gain.value = 1.0;
      this.sourceNode.connect(this.directGain);
      this.directGain.connect(this.audioCtx.destination);

      // Branch 2: Center-Channel Cancellation (O.O.P.S. Real-time vocal stripper)
      const splitter = this.audioCtx.createChannelSplitter(2);
      const merger = this.audioCtx.createChannelMerger(2);
      const inverter = this.audioCtx.createGain();
      inverter.gain.value = -1.0;

      // Bass recovery filter: Preserve low-end drums and bass (< 140Hz)
      const lowpass = this.audioCtx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 140;

      this.sourceNode.connect(splitter);
      this.sourceNode.connect(lowpass);

      // L - R
      splitter.connect(inverter, 1);
      const side = this.audioCtx.createGain();
      splitter.connect(side, 0);
      inverter.connect(side);

      // Mix sides + filtered bass into stereo
      side.connect(merger, 0, 0);
      side.connect(merger, 0, 1);
      lowpass.connect(merger, 0, 0);
      lowpass.connect(merger, 0, 1);

      this.strippedGain = this.audioCtx.createGain();
      this.strippedGain.gain.value = 0.0;
      merger.connect(this.strippedGain);
      this.strippedGain.connect(this.audioCtx.destination);

      this.isConnected = true;
      return true;
    } catch (_) {
      return false;
    }
  }

  public setVocalStripped(stripped: boolean): void {
    if (!this.isConnected || !this.audioCtx || !this.directGain || !this.strippedGain) {
      return;
    }
    this.isStripping = stripped;
    const now = this.audioCtx.currentTime;
    const ramp = 0.05;

    if (stripped) {
      this.directGain.gain.linearRampToValueAtTime(0.0, now + ramp);
      this.strippedGain.gain.linearRampToValueAtTime(1.0, now + ramp);
    } else {
      this.directGain.gain.linearRampToValueAtTime(1.0, now + ramp);
      this.strippedGain.gain.linearRampToValueAtTime(0.0, now + ramp);
    }
  }

  public getIsStripping(): boolean {
    return this.isStripping;
  }

  public resume(): void {
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
  }

  public destroy(): void {
    if (this.audioCtx) {
      this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
    this.isConnected = false;
  }
}
