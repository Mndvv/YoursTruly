<script setup lang="ts">
import { PhPause, PhPlay } from "@phosphor-icons/vue";
import { computed, onMounted, onUnmounted, ref } from "vue";

type DemoLine = { lang: string; label: string; words: string[]; translation: string };

const lines: DemoLine[] = [
  {
    lang: "ES",
    label: "Spanish",
    words: ["La", "música", "te", "enseña", "a", "escuchar"],
    translation: "Music teaches you to listen.",
  },
  {
    lang: "JA",
    label: "Japanese",
    words: ["音楽は", "言葉を", "教えてくれる"],
    translation: "Music teaches you words.",
  },
  {
    lang: "FR",
    label: "French",
    words: ["Chaque", "chanson", "est", "une", "leçon"],
    translation: "Every song is a lesson.",
  },
  {
    lang: "KO",
    label: "Korean",
    words: ["노래로", "배우는", "언어"],
    translation: "A language learned through songs.",
  },
];

const lineIndex = ref(0);
const wordIndex = ref(0);
const paused = ref(false);
const focusIndex = ref(0);
const line = computed(() => lines[lineIndex.value] as DemoLine);
const progress = computed(() => ((wordIndex.value + 1) / line.value.words.length) * 100);

const STEP_MS = 340;
const HOLD_MS = 1100;
let timer: ReturnType<typeof setTimeout> | undefined;

function schedule(delay: number) {
  clearTimeout(timer);
  timer = setTimeout(tick, delay);
}

function tick() {
  if (paused.value) return;
  const current = lines[lineIndex.value] as DemoLine;
  if (wordIndex.value < current.words.length - 1) {
    wordIndex.value += 1;
    schedule(STEP_MS);
  } else {
    lineIndex.value = (lineIndex.value + 1) % lines.length;
    wordIndex.value = 0;
    focusIndex.value = 0;
    schedule(HOLD_MS);
  }
}

function pick(index: number) {
  paused.value = true;
  focusIndex.value = index;
  wordIndex.value = index;
  clearTimeout(timer);
}

function togglePlay() {
  paused.value = !paused.value;
  if (!paused.value) schedule(STEP_MS);
}

function step(delta: number) {
  const count = line.value.words.length;
  const next = (focusIndex.value + delta + count) % count;
  pick(next);
  const el = document.getElementById(`lyric-word-${next}`);
  el?.focus();
}

onMounted(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    paused.value = true;
    wordIndex.value = Math.max((lines[0]?.words.length ?? 1) - 1, 0);
  } else {
    schedule(STEP_MS);
  }
});

onUnmounted(() => clearTimeout(timer));
</script>

<template>
  <div
    class="relative overflow-hidden rounded-3xl border border-white/15 bg-surface p-5 shadow-lift sm:p-6"
  >
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <span
          class="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-accent-fg"
        >
          Live demo
        </span>
        <span class="text-xs font-medium text-fg-muted">{{ line.label }}</span>
      </div>
      <button
        type="button"
        class="inline-flex size-11 items-center justify-center rounded-full border border-line text-fg-muted transition-colors duration-150 hover:border-line-strong hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        :aria-label="paused ? 'Play the lyric demo' : 'Pause the lyric demo'"
        @click="togglePlay"
      >
        <PhPlay v-if="paused" :size="16" weight="fill" />
        <PhPause v-else :size="16" weight="fill" />
      </button>
    </div>

    <div class="mt-6 min-h-[7.5rem] sm:min-h-[8.5rem]">
      <Transition name="line" mode="out-in">
        <p
          :key="lineIndex"
          class="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 font-display text-2xl font-medium leading-tight tracking-[-0.02em] text-fg-strong sm:text-3xl"
          role="group"
          aria-label="Tap a word to hold it"
          @keydown.left.prevent="step(-1)"
          @keydown.right.prevent="step(1)"
        >
          <button
            v-for="(word, index) in line.words"
            :id="`lyric-word-${index}`"
            :key="`${line.lang}-${word}`"
            type="button"
            :tabindex="focusIndex === index ? 0 : -1"
            class="rounded-md px-1 py-0.5 transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            :class="
              index === wordIndex
                ? 'bg-accent text-accent-ink'
                : 'text-fg-strong/85 hover:bg-surface-2 hover:text-fg-strong'
            "
            @click="pick(index)"
            @focus="focusIndex = index"
          >
            {{ word }}
          </button>
        </p>
      </Transition>

      <p class="mt-3 text-sm text-fg-muted">{{ line.translation }}</p>
    </div>

    <div class="mt-5">
      <div class="h-1.5 overflow-hidden rounded-full bg-surface-2" role="presentation">
        <div
          class="h-full rounded-full bg-accent transition-[width] duration-200 ease-out"
          :style="{ width: `${progress}%` }"
        />
      </div>
      <p class="mt-3 text-xs text-fg-faint">
        Tap a word to hold it. Arrow keys step through the line.
      </p>
    </div>
  </div>
</template>

<style scoped>
.line-enter-active,
.line-leave-active {
  transition:
    opacity 160ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
}
.line-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.line-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
