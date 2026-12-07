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
const props = withDefaults(defineProps<Props>(), { isDuetMode: false });

function isWordActive(startMs?: number | null, endMs?: number | null): boolean {
  if (startMs == null || endMs == null) return false;
  return props.currentTimeMs >= startMs && props.currentTimeMs < endMs;
}

function isWordPast(endMs?: number | null): boolean {
  return endMs != null && props.currentTimeMs >= endMs;
}

const singerColorClass = computed(() => {
  if (!props.isDuetMode) return "text-fg-strong";
  if (props.currentLine?.singer === 1) return "text-info";
  if (props.currentLine?.singer === 2) return "text-accent";
  return "text-brand-fg";
});
</script>

<template>
  <div
    class="relative flex min-h-[176px] w-full select-none flex-col items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface/90 p-4 text-center shadow-card backdrop-blur-md transition-colors sm:min-h-[208px] sm:p-6"
  >
    <div
      class="pointer-events-none absolute inset-x-8 -top-16 h-24 rounded-full bg-brand/20 blur-3xl"
      aria-hidden="true"
    />

    <div v-if="isDuetMode && currentLine" class="relative mb-3">
      <DuetSingerBadge :singer="currentLine.singer" />
    </div>

    <div v-if="currentLine" class="relative flex max-w-2xl flex-col items-center gap-1.5 px-2">
      <p
        v-if="currentLine.transliteration"
        class="text-xs font-medium tracking-wide text-accent-fg/90 sm:text-sm"
      >
        {{ currentLine.transliteration }}
      </p>

      <div
        v-if="currentLine.words && currentLine.words.length > 0"
        class="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xl font-extrabold leading-tight tracking-tight transition-colors duration-150 sm:text-2xl md:text-3xl"
        :class="singerColorClass"
      >
        <span
          v-for="word in currentLine.words"
          :key="word.id"
          class="inline-block transition-[transform,opacity] duration-150"
          :class="
            isWordActive(word.startMs, word.endMs)
              ? 'scale-110 font-black text-fg-strong underline decoration-brand decoration-2 underline-offset-4'
              : isWordPast(word.endMs)
                ? 'opacity-90'
                : 'opacity-45'
          "
        >
          {{ word.text }}
        </span>
      </div>

      <p
        v-else
        class="text-xl font-extrabold leading-tight tracking-tight sm:text-2xl md:text-3xl"
        :class="singerColorClass"
      >
        {{ currentLine.text }}
      </p>
    </div>

    <div v-else class="relative flex flex-col items-center gap-1.5 py-4">
      <span class="text-sm font-semibold uppercase tracking-[0.16em] text-fg-muted">Musical interlude</span>
      <span class="text-xs text-fg-faint">Get ready to sing…</span>
    </div>

    <div
      v-if="nextLine"
      class="relative mt-4 flex w-full max-w-xl items-center gap-2 border-t border-line/70 px-2 pt-3 text-xs font-medium text-fg-muted sm:text-sm"
    >
      <DuetSingerBadge v-if="isDuetMode" :singer="nextLine.singer" is-compact />
      <span class="shrink-0 text-[10px] font-bold uppercase tracking-[0.12em] text-fg-faint">Up next</span>
      <span class="truncate">{{ nextLine.text }}</span>
    </div>
  </div>
</template>
