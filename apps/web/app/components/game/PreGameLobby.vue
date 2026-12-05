<script setup lang="ts">
import {
  PhArrowLeft,
  PhCheck,
  PhPenNib,
  PhPlay,
  PhShieldCheck,
  PhSquaresFour,
  PhTextbox,
} from "@phosphor-icons/vue";
import type { SongDetailDto } from "@yourstruly/contracts";
import type { DifficultyLevel, PauseMode } from "@yourstruly/core";
import { computed, ref } from "vue";
import AppButton from "../ui/AppButton.vue";
import AppSwitch from "../ui/AppSwitch.vue";
import LobbySongCard from "./LobbySongCard.vue";
import PauseModeSelector from "./PauseModeSelector.vue";

interface Props {
  song: SongDetailDto;
  initialMode?: "write" | "choice";
  initialDifficulty?: DifficultyLevel;
  initialPauseMode?: PauseMode;
  initialIgnoreSymbols?: boolean;
  initialDebounceDoubleLetters?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  initialMode: "choice",
  initialDifficulty: "intermediate",
  initialPauseMode: "verse_loop",
  initialIgnoreSymbols: true,
  initialDebounceDoubleLetters: true,
});

interface StartPayload {
  mode: "write" | "choice";
  difficulty: DifficultyLevel;
  pauseMode: PauseMode;
  ignoreSymbols: boolean;
  debounceDoubleLetters: boolean;
}
const emit = defineEmits<(e: "start", config: StartPayload) => void>();

const selectedMode = ref<"write" | "choice">(props.initialMode);
const selectedDifficulty = ref<DifficultyLevel>(props.initialDifficulty);
const selectedPauseMode = ref<PauseMode>(props.initialPauseMode);
const selectedIgnoreSymbols = ref(props.initialIgnoreSymbols);
const selectedDebounce = ref(props.initialDebounceDoubleLetters);

const modes = [
  { value: "choice" as const, label: "Choice", desc: "Pick 1 of 4 words", icon: PhSquaresFour },
  { value: "write" as const, label: "Write", desc: "Type and auto-submit", icon: PhPenNib },
];

const difficultyOptions: Array<{
  level: DifficultyLevel;
  label: string;
  gaps: number;
  note: string;
}> = [
  { level: "beginner", label: "Beginner", gaps: 1, note: "10%" },
  { level: "intermediate", label: "Intermediate", gaps: 2, note: "25%" },
  { level: "advanced", label: "Advanced", gaps: 3, note: "50%" },
  { level: "expert", label: "Expert", gaps: 4, note: "100%" },
];

const summary = computed(() => {
  const mode = modes.find((m) => m.value === selectedMode.value)?.label;
  const level = difficultyOptions.find((d) => d.level === selectedDifficulty.value)?.label;
  const pause = { verse_loop: "Verse loop", strict: "Strict pause", continuous: "Continuous" }[
    selectedPauseMode.value
  ];
  return `${mode} · ${level} · ${pause}`;
});

function handleStart() {
  emit("start", {
    mode: selectedMode.value,
    difficulty: selectedDifficulty.value,
    pauseMode: selectedPauseMode.value,
    ignoreSymbols: selectedIgnoreSymbols.value,
    debounceDoubleLetters: selectedDebounce.value,
  });
}
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
    <NuxtLink
      to="/"
      class="inline-flex min-h-11 items-center gap-1.5 rounded-full text-xs font-semibold text-fg-muted transition-colors hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <PhArrowLeft :size="14" weight="bold" aria-hidden="true" />
      Catalog
    </NuxtLink>

    <div class="mt-4 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
      <LobbySongCard :song="song" class="animate-rise" />

      <!-- Setup -->
      <div class="flex flex-col gap-5 animate-rise [animation-delay:80ms]">
        <div>
          <p id="mode-label" class="text-xs font-semibold uppercase tracking-[0.14em] text-fg-faint">How you answer</p>
          <div class="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-labelledby="mode-label">
            <button
              v-for="mode in modes"
              :key="mode.value"
              type="button"
              role="radio"
              :aria-checked="selectedMode === mode.value"
              class="flex min-h-[64px] items-center gap-2.5 rounded-xl border p-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              :class="selectedMode === mode.value ? 'border-brand bg-brand-soft' : 'border-line bg-surface hover:border-line-strong hover:bg-surface-2'"
              @click="selectedMode = mode.value"
            >
              <component :is="mode.icon" :size="18" weight="bold" aria-hidden="true" class="shrink-0" :class="selectedMode === mode.value ? 'text-brand-fg' : 'text-fg-faint'" />
              <span class="min-w-0">
                <span class="block text-sm font-semibold" :class="selectedMode === mode.value ? 'text-fg-strong' : 'text-fg'">{{ mode.label }}</span>
                <span class="mt-0.5 block truncate text-xs text-fg-muted">{{ mode.desc }}</span>
              </span>
              <PhCheck v-if="selectedMode === mode.value" :size="15" weight="bold" class="ml-auto shrink-0 text-brand-fg" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div>
          <p id="difficulty-label" class="text-xs font-semibold uppercase tracking-[0.14em] text-fg-faint">Gaps per line</p>
          <div class="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-labelledby="difficulty-label">
            <button
              v-for="opt in difficultyOptions"
              :key="opt.level"
              type="button"
              role="radio"
              :aria-checked="selectedDifficulty === opt.level"
              class="flex min-h-[54px] items-center gap-2 rounded-xl border px-3 py-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              :class="selectedDifficulty === opt.level ? 'border-brand bg-brand-soft' : 'border-line bg-surface hover:border-line-strong hover:bg-surface-2'"
              @click="selectedDifficulty = opt.level"
            >
              <span class="min-w-0 flex-1">
                <span class="block text-xs font-semibold" :class="selectedDifficulty === opt.level ? 'text-fg-strong' : 'text-fg'">{{ opt.label }}</span>
                <span class="mt-0.5 block text-xs text-fg-muted tnum">{{ opt.note }} of words hidden</span>
              </span>
              <span class="flex gap-0.5" aria-hidden="true">
                <span
                  v-for="bar in 4"
                  :key="bar"
                  class="h-4 w-1 rounded-full"
                  :class="bar <= opt.gaps ? (selectedDifficulty === opt.level ? 'bg-brand' : 'bg-fg-faint/50') : 'bg-line'"
                />
              </span>
            </button>
          </div>
        </div>

        <PauseModeSelector v-model="selectedPauseMode" />

        <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <AppSwitch v-model="selectedIgnoreSymbols" label="Ignore punctuation" description="don't matches dont">
            <PhTextbox :size="16" weight="bold" aria-hidden="true" class="shrink-0 text-fg-faint" />
          </AppSwitch>
          <AppSwitch v-model="selectedDebounce" label="Anti-chatter" description="Filters doubled letters">
            <PhShieldCheck :size="16" weight="bold" aria-hidden="true" class="shrink-0 text-fg-faint" />
          </AppSwitch>
        </div>

        <div class="rounded-2xl border border-line bg-surface/95 p-3 shadow-card backdrop-blur lg:sticky lg:bottom-3 lg:z-10 lg:shadow-lift">
          <div class="flex items-center gap-3">
            <div class="min-w-0 flex-1">
              <p class="truncate text-xs font-medium text-fg-faint">{{ summary }}</p>
              <p class="mt-0.5 text-xs text-fg-muted">Space to pause · Esc to leave</p>
            </div>
            <AppButton size="lg" @click="handleStart">
              <PhPlay :size="16" weight="fill" aria-hidden="true" />
              Start
            </AppButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
