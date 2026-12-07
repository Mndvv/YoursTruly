import type { LyricLineData, SongDetailDto } from "@yourstruly/contracts";
import {
  DualPlayerSyncController,
  DuetLinePartitioner,
  DuetTurnResolver,
  SyncClockEngine,
} from "@yourstruly/core";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type YouTubePlayer from "../components/player/YouTubePlayer.vue";
import { useInstrumentalAutoFetch } from "./useInstrumentalAutoFetch";

type PlayerRef = InstanceType<typeof YouTubePlayer> | null;
type GameMode = "karaoke" | "duet";

export function useKaraokeSession(
  song: SongDetailDto,
  gameMode: GameMode,
  initialParticipation = 50,
) {
  const partitioner = new DuetLinePartitioner();
  const turnResolver = new DuetTurnResolver();
  const syncEngine = new SyncClockEngine();
  const syncController = new DualPlayerSyncController();

  const currentTimeMs = ref(0);
  const isPaused = ref(false);
  const instrumentalFailed = ref(false);
  const primaryRef = ref<PlayerRef>(null);
  const instrumentalRef = ref<PlayerRef>(null);
  const primaryReady = ref(false);
  const instrumentalReady = ref(false);

  const { instrumentalId, isSearching } = useInstrumentalAutoFetch(song);
  const effectiveInstrumentalId = computed(
    () => instrumentalId.value || song.instrumentalYoutubeId || null,
  );

  const useInstrumental = ref(Boolean(effectiveInstrumentalId.value));
  const duetModeType = ref<"artist_duet" | "full_instrumental">("artist_duet");
  const duetParticipation = ref<number>(initialParticipation);

  watch(effectiveInstrumentalId, (id) => {
    if (id) {
      useInstrumental.value = true;
      instrumentalFailed.value = false;
    }
  });

  // isArtistDuet also requires instrumental NOT to have failed
  const isArtistDuet = computed(
    () => gameMode === "duet" && duetModeType.value === "artist_duet" && !instrumentalFailed.value,
  );

  const isInstrumentalActive = computed(
    () =>
      !isArtistDuet.value &&
      !instrumentalFailed.value &&
      useInstrumental.value &&
      Boolean(effectiveInstrumentalId.value),
  );

  const partitionedLines = computed<LyricLineData[]>(() => {
    const lines = song.lyricsData?.lines ?? [];
    return gameMode === "duet"
      ? partitioner.partition(lines, { participation: duetParticipation.value })
      : lines;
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

  const activeTrackSource = computed(() => {
    if (!isArtistDuet.value || !effectiveInstrumentalId.value) return "artist";
    return turnResolver.resolve(partitionedLines.value, currentTimeMs.value, song.globalOffsetMs);
  });

  const primaryVol = computed(() => (activeTrackSource.value === "instrumental" ? 0 : 100));
  const instrumentalVol = computed(() => (activeTrackSource.value === "instrumental" ? 100 : 0));

  watch([primaryVol, instrumentalVol], ([pv, iv]) => syncController.applyVolumes(pv, iv));

  const activeVideoId = computed(() => {
    if (isArtistDuet.value || instrumentalFailed.value) return song.youtubeId;
    return useInstrumental.value && effectiveInstrumentalId.value
      ? effectiveInstrumentalId.value
      : song.youtubeId;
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

  function onInstrumentalError() {
    instrumentalFailed.value = true;
    syncController.notifySecondaryFailed();
  }

  function onPrimaryError() {
    if (activeVideoId.value && activeVideoId.value === effectiveInstrumentalId.value) {
      instrumentalFailed.value = true;
    }
  }

  function tryAttachSync() {
    if (!isArtistDuet.value || !primaryReady.value || !instrumentalReady.value) return;
    if (!primaryRef.value || !instrumentalRef.value || instrumentalFailed.value) return;
    syncController.attach(
      {
        getTimeMs: () => primaryRef.value?.getTimeMs() ?? 0,
        seekTo: (s) => primaryRef.value?.seekTo(s),
        setVolume: (v) => primaryRef.value?.setVolume(v),
        setPlaybackRate: (r) => primaryRef.value?.setPlaybackRate(r),
      },
      {
        getTimeMs: () => instrumentalRef.value?.getTimeMs() ?? 0,
        seekTo: (s) => instrumentalRef.value?.seekTo(s),
        setVolume: (v) => instrumentalRef.value?.setVolume(v),
        setPlaybackRate: (r) => instrumentalRef.value?.setPlaybackRate(r),
      },
      song.videoStartMs ?? 0,
      onInstrumentalError,
    );
  }

  function onPlayerReady() {
    primaryReady.value = true;
    tryAttachSync();
  }

  function onInstrumentalReady() {
    instrumentalReady.value = true;
    if (isPaused.value) instrumentalRef.value?.pause();
    else instrumentalRef.value?.play();
    tryAttachSync();
  }

  onBeforeUnmount(() => syncController.detach());

  return {
    primaryRef,
    instrumentalRef,
    currentTimeMs,
    isPaused,
    useInstrumental,
    duetModeType,
    duetParticipation,
    effectiveInstrumentalId,
    isArtistDuet,
    isInstrumentalActive,
    isSearching,
    instrumentalFailed,
    primaryVol,
    instrumentalVol,
    activeVideoId,
    currentLine,
    nextLine,
    activeDuetSinger,
    onTimeUpdate,
    onPlayerReady,
    onInstrumentalReady,
    onInstrumentalError,
    onPrimaryError,
  };
}
