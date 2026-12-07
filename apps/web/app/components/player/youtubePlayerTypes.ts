export interface YouTubePlayerProps {
  videoId: string;
  startMs?: number;
  endMs?: number | null;
  playbackRate?: number;
  isPaused?: boolean;
  autoplay?: boolean;
  showControls?: boolean;
  disableScrubbing?: boolean;
  isBlurred?: boolean;
  volume?: number;
}

export interface YTPlayerInstance {
  getCurrentTime?: () => number;
  pauseVideo?: () => void;
  playVideo?: () => void;
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void;
  destroy?: () => void;
  setPlaybackRate?: (rate: number) => void;
  setVolume?: (volume: number) => void;
  unMute?: () => void;
  unloadModule?: (module: string) => void;
  setOption?: (module: string, option: string, value: unknown) => void;
}

export function buildPlayerVars(props: YouTubePlayerProps) {
  return {
    autoplay: props.autoplay ? 1 : 0,
    controls: props.showControls && !props.disableScrubbing ? 1 : 0,
    disablekb: props.disableScrubbing ? 1 : 0,
    fs: 0,
    rel: 0,
    cc_load_policy: 0,
    iv_load_policy: 3,
    start: Math.floor((props.startMs ?? 0) / 1000),
    playsinline: 1,
    enablejsapi: 1,
    ...(typeof window !== "undefined" ? { origin: window.location.origin } : {}),
  };
}

let ytApiPromise: Promise<void> | null = null;

export function loadYouTubeIframeApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  const win = window as unknown as Record<string, unknown>;
  const yt = win.YT as Record<string, unknown> | undefined;
  if (yt?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const prevReady = win.onYouTubeIframeAPIReady as (() => void) | undefined;
    win.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      resolve();
    };
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(tag);
    }
  });
  return ytApiPromise;
}
