<script setup lang="ts">
import {
  PhArrowLeft,
  PhCheckCircle,
  PhMicrophoneStage,
  PhMusicNotes,
  PhUsers,
} from "@phosphor-icons/vue";
import type { LyricLineData, SongDetailDto } from "@yourstruly/contracts";
import { DuetLinePartitioner, SyncClockEngine } from "@yourstruly/core";
import { computed, ref } from "vue";
import YouTubePlayer from "../player/YouTubePlayer.vue";
import KaraokeTeleprompter from "./KaraokeTeleprompter.vue";

interface Props {
  song: SongDetailDto;
  gameMode: "karaoke" | "duet";
}

const props = defineProps<Props>();
defineEmits<(e: "exit") => void>();

const partitioner = new DuetLinePartitioner();
const syncEngine = new SyncClockEngine();
const currentTimeMs = ref(0);
const useInstrumental = ref(Boolean(props.song.instrumentalYoutubeId));

const activeVideoId = computed(() => {
  if (useInstrumental.value && props.song.instrumentalYoutubeId) {
    return props.song.instrumentalYoutubeId;
  }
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
        <!-- Track switch toggle (if instrumental available) -->
        <button
          v-if="song.instrumentalYoutubeId"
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
          <span>{{ useInstrumental ? "Instrumental Track" : "Original Track" }}</span>
        </button>

        <!-- Mode badge -->
        <div class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-950/80 border border-violet-700/50 text-violet-300 text-xs font-semibold">
          <component :is="gameMode === 'duet' ? PhUsers : PhMicrophoneStage" :size="14" weight="bold" />
          <span>{{ gameMode === 'duet' ? 'Duet Mode' : 'Solo Karaoke' }}</span>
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
          autoplay
          show-controls
          @timeupdate="onTimeUpdate"
          @ended="$emit('exit')"
        />
      </div>
    </div>

    <!-- Instrumental active notification badge -->
    <div v-if="useInstrumental && song.instrumentalYoutubeId" class="flex items-center justify-center gap-1.5 text-xs text-emerald-400/90 font-medium">
      <PhCheckCircle :size="14" weight="fill" />
      <span>Clean Instrumental Video Active (No vocals)</span>
    </div>

    <!-- Teleprompter Area -->
    <KaraokeTeleprompter
      :current-line="currentLine"
      :next-line="nextLine"
      :current-time-ms="currentTimeMs"
      :is-duet-mode="gameMode === 'duet'"
    />
  </div>
</template>
