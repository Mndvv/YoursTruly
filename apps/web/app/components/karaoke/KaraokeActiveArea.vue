<script setup lang="ts">
import {
  PhArrowLeft,
  PhMicrophoneStage,
  PhMusicNotes,
  PhUserSwitch,
  PhUsers,
} from "@phosphor-icons/vue";
import type { LyricLineData, SongDetailDto } from "@yourstruly/contracts";
import { DuetLinePartitioner, SyncClockEngine } from "@yourstruly/core";
import { computed, ref, watch } from "vue";
import { useInstrumentalAutoFetch } from "../../composables/useInstrumentalAutoFetch";
import YouTubePlayer from "../player/YouTubePlayer.vue";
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
const currentTimeMs = ref(0);
const { instrumentalId, isSearching } = useInstrumentalAutoFetch(props.song);

const effectiveInstrumentalId = computed(
  () => instrumentalId.value || props.song.instrumentalYoutubeId || null,
);
const useInstrumental = ref(Boolean(effectiveInstrumentalId.value));
const guideVocalVolume = ref(30);
const duetModeType = ref<"artist_duet" | "full_instrumental">("artist_duet");
const duetDuckVolume = ref(30);

watch(effectiveInstrumentalId, (id) => {
  if (id) useInstrumental.value = true;
});

const isArtistDuet = computed(
  () => props.gameMode === "duet" && duetModeType.value === "artist_duet",
);
const isInstrumentalActive = computed(
  () => !isArtistDuet.value && useInstrumental.value && Boolean(effectiveInstrumentalId.value),
);

const activeVideoId = computed(() => {
  if (isArtistDuet.value) return props.song.youtubeId;
  if (isInstrumentalActive.value && effectiveInstrumentalId.value)
    return effectiveInstrumentalId.value;
  return props.song.youtubeId;
});

const partitionedLines = computed<LyricLineData[]>(() => {
  const lines = props.song.lyricsData?.lines ?? [];
  if (props.gameMode !== "duet") return lines;
  return partitioner.partition(lines);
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
  if (!currentLine.value) return "interlude";
  return currentLine.value.singer ?? 1;
});

const playerVolume = computed(() => {
  if (isArtistDuet.value) {
    if (activeDuetSinger.value === 2) {
      return duetDuckVolume.value;
    }
    return 100;
  }
  if (props.gameMode === "duet") return 100;
  return isInstrumentalActive.value ? 100 : guideVocalVolume.value;
});

const nextLine = computed(() => {
  if (!currentLine.value) {
    return partitionedLines.value.length > 0 ? partitionedLines.value[0] : null;
  }
  const idx = partitionedLines.value.findIndex((l) => l.id === currentLine.value?.id);
  if (idx !== -1 && idx + 1 < partitionedLines.value.length) {
    return partitionedLines.value[idx + 1];
  }
  return null;
});

function onTimeUpdate(time: number) {
  currentTimeMs.value = time;
}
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
      <div class="w-full max-w-[480px]">
        <YouTubePlayer
          :video-id="activeVideoId"
          :start-ms="song.videoStartMs"
          :end-ms="song.videoEndMs"
          :volume="playerVolume"
          autoplay
          show-controls
          @timeupdate="onTimeUpdate"
          @ended="$emit('exit')"
        />
      </div>
    </div>

    <!-- Instrumental active or Guide Vocal fallback status banner -->
    <KaraokeTrackStatus
      :is-instrumental-active="isInstrumentalActive"
      :is-searching="isSearching"
      :guide-vocal-volume="guideVocalVolume"
      :game-mode="gameMode"
      :is-artist-duet="isArtistDuet"
      :active-duet-singer="activeDuetSinger"
      :duet-duck-volume="duetDuckVolume"
      @update:guide-vocal-volume="guideVocalVolume = $event"
      @update:duet-duck-volume="duetDuckVolume = $event"
    />

    <!-- Teleprompter Area -->
    <KaraokeTeleprompter
      :current-line="currentLine"
      :next-line="nextLine"
      :current-time-ms="currentTimeMs"
      :is-duet-mode="gameMode === 'duet'"
    />
  </div>
</template>
