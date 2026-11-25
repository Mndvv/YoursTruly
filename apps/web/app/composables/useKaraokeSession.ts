import type { LyricLineData, SongDetailDto } from "@yourstruly/contracts";
import { DualPlayerSyncController, DuetLinePartitioner, SyncClockEngine } from "@yourstruly/core";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type YouTubePlayer from "../components/player/YouTubePlayer.vue";
import { useInstrumentalAutoFetch } from "./useInstrumentalAutoFetch";

type PlayerRef = InstanceType<typeof YouTubePlayer> | null;
type GameMode = "karaoke" | "duet";

export function useKaraokeSession(song: SongDetailDto, gameMode: GameMode) {
  const partitioner = new DuetLinePartitioner();
  const syncEngine = new SyncClockEngine();
  const syncController = new DualPlayerSyncController();

  const currentTimeMs = ref(0);
  const isPaused = ref(false);
  const primaryRef = ref<PlayerRef>(null);
  const instrumentalRef = ref<PlayerRef>(null);

  const { instrumentalId, isSearching } = useInstrumentalAutoFetch(song);
  const effectiveInstrumentalId = computed(
    () => instrumentalId.value || song.instrumentalYoutubeId || null,
  );

  const useInstrumental = ref(Boolean(effectiveInstrumentalId.value));
  const duetModeType = ref<"artist_duet" | "full_instrumental">("artist_duet");

  watch(effectiveInstrumentalId, (id) => {
    if (id) useInstrumental.value = true;
  });

  const isArtistDuet = computed(() => gameMode === "duet" && duetModeType.value === "artist_duet");

  const isInstrumentalActive = computed(
    () => !isArtistDuet.value && useInstrumental.value && Boolean(effectiveInstrumentalId.value),
  );

  const partitionedLines = computed<LyricLineData[]>(() => {
    const lines = song.lyricsData?.lines ?? [];
    return gameMode === "duet" ? partitioner.partition(lines) : lines;
  });

  const currentLine = computed<LyricLineData | null>(() => {
    const state = syncEngine.resolveState(
      partitionedLines.value,
      currentTimeMs.value,
      song.globalOffsetMs,
    );
    return (state.activeLine as LyricLineData) ?? null;
  });

  const activeDuetSinger = computed(() => {
    if (!isArtistDuet.value) return null;
    return currentLine.value ? (currentLine.value.singer ?? 1) : "interlude";
  });

  const primaryVol = computed(() => {
    if (isArtistDuet.value && effectiveInstrumentalId.value) {
      return activeDuetSinger.value === 2 ? 0 : 100;
    }
    return 100;
  });

  const instrumentalVol = computed(() => {
    if (isArtistDuet.value && effectiveInstrumentalId.value) {
      return activeDuetSinger.value === 2 ? 100 : 0;
    }
    return 100;
  });

  watch([primaryVol, instrumentalVol], ([pv, iv]) => syncController.applyVolumes(pv, iv));

  const activeVideoId = computed(() => {
    if (isArtistDuet.value) return song.youtubeId;
    return effectiveInstrumentalId.value || song.youtubeId;
  });

  const nextLine = computed(() => {
    if (!currentLine.value) return partitionedLines.value[0] ?? null;
    const idx = partitionedLines.value.findIndex((l) => l.id === currentLine.value?.id);
    return idx !== -1 && idx + 1 < partitionedLines.value.length
      ? partitionedLines.value[idx + 1]
      : null;
  });

  function onTimeUpdate(time: number) {
    currentTimeMs.value = time;
  }

  function onPlayerReady() {
    if (!primaryRef.value || !instrumentalRef.value) return;
    syncController.attach(
      {
        getTimeMs: () => primaryRef.value?.getTimeMs() ?? 0,
        seekTo: (s) => primaryRef.value?.seekTo(s),
        setVolume: (v) => primaryRef.value?.setVolume(v),
      },
      {
        getTimeMs: () => instrumentalRef.value?.getTimeMs() ?? 0,
        seekTo: (s) => instrumentalRef.value?.seekTo(s),
        setVolume: (v) => instrumentalRef.value?.setVolume(v),
      },
    );
  }

  onBeforeUnmount(() => syncController.detach());

  return {
    primaryRef,
    instrumentalRef,
    currentTimeMs,
    isPaused,
    useInstrumental,
    duetModeType,
    effectiveInstrumentalId,
    isArtistDuet,
    isInstrumentalActive,
    isSearching,
    primaryVol,
    instrumentalVol,
    activeVideoId,
    currentLine,
    nextLine,
    activeDuetSinger,
    onTimeUpdate,
    onPlayerReady,
  };
}
