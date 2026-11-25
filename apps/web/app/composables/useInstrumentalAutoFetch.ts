import type { SongDetailDto } from "@yourstruly/contracts";
import { onMounted, ref } from "vue";

export function useInstrumentalAutoFetch(song: SongDetailDto) {
  const config = useRuntimeConfig();
  const apiBase = config.public?.apiBase || "http://localhost:4000";

  const instrumentalId = ref<string | null>(song.instrumentalYoutubeId ?? null);
  const isSearching = ref(false);

  async function search() {
    if (instrumentalId.value) return;
    isSearching.value = true;

    try {
      const q = new URLSearchParams({
        title: song.title,
        artist: song.artist,
      });

      if (song.videoStartMs && song.videoEndMs) {
        const durSec = Math.round((song.videoEndMs - song.videoStartMs) / 1000);
        q.set("durationSec", String(durSec));
      }

      const res = await fetch(`${apiBase}/api/youtube/find-instrumental?${q.toString()}`);
      if (!res.ok) return;

      const data = await res.json();
      if (data.bestMatch?.id) {
        instrumentalId.value = data.bestMatch.id;
        song.instrumentalYoutubeId = data.bestMatch.id;
      }
    } catch (_) {
    } finally {
      isSearching.value = false;
    }
  }

  onMounted(() => {
    if (!instrumentalId.value) {
      search();
    }
  });

  return {
    instrumentalId,
    isSearching,
    search,
  };
}
