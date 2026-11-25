import { RealtimeVocalStripperEngine } from "@yourstruly/core";
import { computed, onBeforeUnmount, ref, watch } from "vue";

export function useRealtimeVocalStripper(videoId: () => string, isEnabled: () => boolean) {
  const config = useRuntimeConfig();
  const apiBase = config.public?.apiBase || "http://localhost:4000";

  const audioRef = ref<HTMLAudioElement | null>(null);
  const engine = new RealtimeVocalStripperEngine();
  const isAttached = ref(false);

  const audioStreamUrl = computed(() => {
    if (!isEnabled()) return null;
    return `${apiBase}/api/youtube/audio?id=${encodeURIComponent(videoId())}`;
  });

  function initAudio() {
    if (audioRef.value && !isAttached.value) {
      isAttached.value = engine.attach(audioRef.value);
    }
  }

  function setVocalStripped(stripped: boolean) {
    engine.setVocalStripped(stripped);
  }

  function syncPlayback(currentTimeMs: number, isPaused: boolean) {
    if (!audioRef.value || !isEnabled()) return;
    engine.resume();

    const targetSec = currentTimeMs / 1000;
    if (Math.abs(audioRef.value.currentTime - targetSec) > 0.3) {
      audioRef.value.currentTime = targetSec;
    }

    if (isPaused && !audioRef.value.paused) {
      audioRef.value.pause();
    } else if (!isPaused && audioRef.value.paused) {
      audioRef.value.play().catch(() => {});
    }
  }

  watch(audioRef, () => initAudio());

  onBeforeUnmount(() => {
    engine.destroy();
  });

  return {
    audioRef,
    audioStreamUrl,
    isAttached,
    initAudio,
    setVocalStripped,
    syncPlayback,
  };
}
