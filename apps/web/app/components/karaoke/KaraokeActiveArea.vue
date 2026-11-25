<script setup lang="ts">
import {
  PhArrowLeft,
  PhMicrophoneStage,
  PhMusicNotes,
  PhUserSwitch,
  PhUsers,
} from "@phosphor-icons/vue";
import type { LyricLineData, SongDetailDto } from "@yourstruly/contracts";
import { DualPlayerSyncController, DuetLinePartitioner, SyncClockEngine } from "@yourstruly/core";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useInstrumentalAutoFetch } from "../../composables/useInstrumentalAutoFetch";
import type YouTubePlayer from "../player/YouTubePlayer.vue";
import KaraokeTeleprompter from "./KaraokeTeleprompter.vue";
import KaraokeTrackStatus from "./KaraokeTrackStatus.vue";

interface Props {
  song: SongDetailDto;
  gameMode: "karaoke" | "duet";
}

const props = defineProps<Props>();
defineEmits<(e: "exit") => void>();

const partitioner = new DuetLinePartitioner();
const syncEngine = new SyncClockEngine();
const syncController = new DualPlayerSyncController();
const currentTimeMs = ref(0);
const isPaused = ref(false);

const primaryRef = ref<InstanceType<typeof YouTubePlayer> | null>(null);
const instrumentalRef = ref<InstanceType<typeof YouTubePlayer> | null>(null);

const { instrumentalId, isSearching } = useInstrumentalAutoFetch(props.song);
const effectiveInstrumentalId = computed(
  () => instrumentalId.value || props.song.instrumentalYoutubeId || null,
);

const useInstrumental = ref(Boolean(effectiveInstrumentalId.value));
const duetModeType = ref<"artist_duet" | "full_instrumental">("artist_duet");

watch(effectiveInstrumentalId, (id) => {
  if (id) useInstrumental.value = true;
});

const isArtistDuet = computed(
  () => props.gameMode === "duet" && duetModeType.value === "artist_duet",
);
const isInstrumentalActive = computed(
  () => !isArtistDuet.value && useInstrumental.value && Boolean(effectiveInstrumentalId.value),
);

const partitionedLines = computed<LyricLineData[]>(() => {
  const lines = props.song.lyricsData?.lines ?? [];
  return props.gameMode === "duet" ? partitioner.partition(lines) : lines;
});

const currentLine = computed<LyricLineData | null>(() => {
  const state = syncEngine.resolveState(
    partitionedLines.value,
    currentTimeMs.value,
    props.song.globalOffsetMs,
  );
  return (state.activeLine as LyricLineData) ?? null;
});

const activeDuetSinger = computed(() => {
  if (!isArtistDuet.value) return null;
  return currentLine.value ? (currentLine.value.singer ?? 1) : "interlude";
});

// Volume logic: primary = original artist, secondary = clean instrumental
// During user's turn (singer 2): primary silent, secondary at 100% (vocal-stripped!)
// During artist's turn (singer 1 / both / interlude): primary at 100%, secondary silent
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

// Apply volumes to players directly via sync controller (no re-render flicker)
watch([primaryVol, instrumentalVol], ([pv, iv]) => {
  syncController.applyVolumes(pv, iv);
});

const activeVideoId = computed(() => {
  if (isArtistDuet.value) return props.song.youtubeId;
  return effectiveInstrumentalId.value || props.song.youtubeId;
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
</script>

<template>
  <div class="w-full max-w-4xl mx-auto px-4 py-4 sm:py-6 flex flex-col gap-4">
    <!-- Top Bar -->
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2 min-w-0">
        <button
          type="button"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs font-semibold text-gray-300 hover:text-white transition"
          @click="$emit('exit')"
        >
          <PhArrowLeft :size="14" weight="bold" />
          <span>Exit</span>
        </button>

        <div class="truncate">
          <h2 class="text-sm sm:text-base font-bold text-white truncate">{{ song.title }}</h2>
          <p class="text-xs text-gray-400 truncate">{{ song.artist }}</p>
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          v-if="gameMode === 'duet'"
          type="button"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition"
          :class="[
            isArtistDuet
              ? 'bg-violet-950/90 border-violet-500/60 text-violet-200'
              : 'bg-emerald-950/80 border-emerald-600/50 text-emerald-300',
          ]"
          @click="duetModeType = isArtistDuet ? 'full_instrumental' : 'artist_duet'"
        >
          <PhUserSwitch :size="13" weight="bold" />
          <span>{{ isArtistDuet ? "Duet with Artist" : "2 Live Humans" }}</span>
        </button>

        <button
          v-else-if="effectiveInstrumentalId"
          type="button"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition"
          :class="[
            useInstrumental
              ? 'bg-emerald-950/80 border-emerald-600/50 text-emerald-300'
              : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-gray-200',
          ]"
          @click="useInstrumental = !useInstrumental"
        >
          <PhMusicNotes :size="13" weight="bold" />
          <span>{{ useInstrumental ? "Instrumental" : "Original" }}</span>
        </button>

        <div class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-950/80 border border-violet-700/50 text-violet-300 text-xs font-semibold">
          <component :is="gameMode === 'duet' ? PhUsers : PhMicrophoneStage" :size="14" weight="bold" />
          <span>{{ gameMode === 'duet' ? 'Duet' : 'Solo' }}</span>
        </div>
      </div>
    </div>

    <!-- Video Player Area -->
    <div class="w-full flex justify-center">
      <div class="w-full max-w-[480px] relative">
        <!-- Primary: original artist video -->
        <YouTubePlayer
          ref="primaryRef"
          :video-id="activeVideoId"
          :start-ms="song.videoStartMs"
          :end-ms="song.videoEndMs"
          :volume="primaryVol"
          :is-paused="isPaused"
          autoplay
          show-controls
          @timeupdate="onTimeUpdate"
          @play="isPaused = false; onPlayerReady()"
          @pause="isPaused = true"
          @ended="$emit('exit')"
        />

        <!-- Secondary: hidden clean instrumental player (for Duet with Artist) -->
        <div
          v-if="isArtistDuet && effectiveInstrumentalId"
          class="w-0 h-0 overflow-hidden absolute opacity-0 pointer-events-none"
        >
          <YouTubePlayer
            ref="instrumentalRef"
            :video-id="effectiveInstrumentalId"
            :start-ms="song.videoStartMs"
            :end-ms="song.videoEndMs"
            :volume="instrumentalVol"
            :is-paused="isPaused"
            autoplay
          />
        </div>
      </div>
    </div>

    <!-- Track status banner -->
    <KaraokeTrackStatus
      :is-instrumental-active="isInstrumentalActive"
      :is-searching="isSearching"
      :game-mode="gameMode"
      :is-artist-duet="isArtistDuet"
      :active-duet-singer="activeDuetSinger"
    />

    <!-- Teleprompter -->
    <KaraokeTeleprompter
      :current-line="currentLine"
      :next-line="nextLine"
      :current-time-ms="currentTimeMs"
      :is-duet-mode="gameMode === 'duet'"
    />
  </div>
</template>
