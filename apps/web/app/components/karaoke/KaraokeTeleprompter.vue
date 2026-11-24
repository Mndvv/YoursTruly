<script setup lang="ts">
import type { LyricLineData } from "@yourstruly/contracts";
import { computed } from "vue";
import DuetSingerBadge from "./DuetSingerBadge.vue";

interface Props {
  currentLine: LyricLineData | null;
  nextLine: LyricLineData | null;
  currentTimeMs: number;
  isDuetMode?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isDuetMode: false,
});

function isWordActive(startMs?: number | null, endMs?: number | null): boolean {
  if (startMs == null || endMs == null) return false;
  return props.currentTimeMs >= startMs && props.currentTimeMs < endMs;
}

function isWordPast(endMs?: number | null): boolean {
  if (endMs == null) return false;
  return props.currentTimeMs >= endMs;
}

const singerColorClass = computed(() => {
  if (!props.isDuetMode) return "text-white";
  if (props.currentLine?.singer === 1) return "text-cyan-300";
  if (props.currentLine?.singer === 2) return "text-violet-300";
  return "text-amber-300";
});
</script>

<template>
  <div class="w-full flex flex-col items-center justify-center p-4 sm:p-6 text-center select-none min-h-[170px] sm:min-h-[210px] rounded-2xl bg-gray-950/80 border border-gray-800 shadow-xl backdrop-blur-md transition-all">
    <!-- Duet Singer indicator -->
    <div v-if="isDuetMode && currentLine" class="mb-3">
      <DuetSingerBadge :singer="currentLine.singer" />
    </div>

    <!-- Active Lyric Line Display -->
    <div v-if="currentLine" class="flex flex-col items-center gap-1.5 max-w-2xl px-2">
      <!-- Transliteration / Romanization -->
      <p
        v-if="currentLine.transliteration"
        class="text-xs sm:text-sm font-medium text-amber-300/80 tracking-wide"
      >
        {{ currentLine.transliteration }}
      </p>

      <!-- Main Lyric Line with Syllable/Word Highlight -->
      <div
        v-if="currentLine.words && currentLine.words.length > 0"
        class="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xl sm:text-2xl md:text-3xl font-extrabold leading-tight tracking-tight"
        :class="singerColorClass"
      >
        <span
          v-for="word in currentLine.words"
          :key="word.id"
          class="transition-all duration-150 inline-block"
          :class="[
            isWordActive(word.startMs, word.endMs)
              ? 'scale-110 underline decoration-2 underline-offset-4 brightness-125 font-black text-white'
              : isWordPast(word.endMs)
                ? 'opacity-90 font-extrabold'
                : 'opacity-40 font-semibold',
          ]"
        >
          {{ word.text }}
        </span>
      </div>

      <!-- Fallback plain text if no word tokens -->
      <p
        v-else
        class="text-xl sm:text-2xl md:text-3xl font-extrabold leading-tight tracking-tight text-white"
        :class="singerColorClass"
      >
        {{ currentLine.text }}
      </p>
    </div>

    <!-- Instrumental / Intro Interlude -->
    <div v-else class="flex flex-col items-center gap-1.5 text-gray-500 py-4">
      <span class="text-sm sm:text-base font-semibold tracking-wider uppercase text-gray-400 animate-pulse">
        Musical Interlude
      </span>
      <span class="text-xs text-gray-500">Get ready to sing...</span>
    </div>

    <!-- Next Line Preview -->
    <div
      v-if="nextLine"
      class="mt-4 pt-3 border-t border-gray-800/60 flex items-center gap-2 text-xs sm:text-sm text-gray-400 font-medium max-w-xl truncate px-2"
    >
      <DuetSingerBadge
        v-if="isDuetMode"
        :singer="nextLine.singer"
        is-compact
      />
      <span class="text-gray-500 text-[10px] uppercase font-bold tracking-wider shrink-0">Up Next:</span>
      <span class="truncate">{{ nextLine.text }}</span>
    </div>
  </div>
</template>
