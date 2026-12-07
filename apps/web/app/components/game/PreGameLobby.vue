<script setup lang="ts">
import { PhArrowLeft, PhPlay, PhShieldCheck, PhTextbox } from "@phosphor-icons/vue";
import type { SongDetailDto } from "@yourstruly/contracts";
import type { DifficultyLevel, PauseMode } from "@yourstruly/core";
import { computed, ref } from "vue";
import { useInstrumentalAutoFetch } from "../../composables/useInstrumentalAutoFetch";
import DuetParticipationSelector from "../karaoke/DuetParticipationSelector.vue";
import KaraokeModeBanner from "../karaoke/KaraokeModeBanner.vue";
import AppButton from "../ui/AppButton.vue";
import AppSwitch from "../ui/AppSwitch.vue";
import GameModeSelector, { type PlayMode } from "./GameModeSelector.vue";
import LobbySongCard from "./LobbySongCard.vue";
import PauseModeSelector from "./PauseModeSelector.vue";

interface Props {
  song: SongDetailDto;
  initialMode?: PlayMode;
  initialDifficulty?: DifficultyLevel;
  initialPauseMode?: PauseMode;
  initialIgnoreSymbols?: boolean;
  initialDebounceDoubleLetters?: boolean;
  initialDuetParticipation?: number;
}

const props = withDefaults(defineProps<Props>(), {
  initialMode: "choice",
  initialDifficulty: "intermediate",
  initialPauseMode: "verse_loop",
  initialIgnoreSymbols: true,
  initialDebounceDoubleLetters: true,
  initialDuetParticipation: 50,
});

interface StartPayload {
  mode: PlayMode;
  difficulty: DifficultyLevel;
  pauseMode: PauseMode;
  ignoreSymbols: boolean;
  debounceDoubleLetters: boolean;
  duetParticipation: number;
}
const emit = defineEmits<(e: "start", config: StartPayload) => void>();

const selectedMode = ref<PlayMode>(props.initialMode);
const selectedDifficulty = ref<DifficultyLevel>(props.initialDifficulty);
const selectedPauseMode = ref<PauseMode>(props.initialPauseMode);
const selectedIgnoreSymbols = ref(props.initialIgnoreSymbols);
const selectedDebounce = ref(props.initialDebounceDoubleLetters);
const selectedDuetParticipation = ref(props.initialDuetParticipation);
const { instrumentalId, isSearching } = useInstrumentalAutoFetch(props.song);

const isKaraokeMode = computed(
  () => selectedMode.value === "karaoke" || selectedMode.value === "duet",
);
const hasInstrumental = computed(() =>
  Boolean(instrumentalId.value || props.song.instrumentalYoutubeId),
);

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
  if (isKaraokeMode.value) {
    if (selectedMode.value === "duet") {
      const partLabel =
        selectedDuetParticipation.value === 0
          ? "Sing along"
          : `${selectedDuetParticipation.value}% you`;
      return `Duet · ${partLabel} · ${hasInstrumental.value ? "Instrumental" : "Guide vocals"}`;
    }
    return `Karaoke · ${hasInstrumental.value ? "Instrumental" : "Guide vocals"}`;
  }
  const level = difficultyOptions.find((d) => d.level === selectedDifficulty.value)?.label;
  const pause = { verse_loop: "Verse loop", strict: "Strict pause", continuous: "Continuous" }[
    selectedPauseMode.value
  ];
  return `${selectedMode.value === "write" ? "Write" : "Choice"} · ${level} · ${pause}`;
});

function handleStart() {
  emit("start", {
    mode: selectedMode.value,
    difficulty: selectedDifficulty.value,
    pauseMode: isKaraokeMode.value ? "continuous" : selectedPauseMode.value,
    ignoreSymbols: selectedIgnoreSymbols.value,
    debounceDoubleLetters: selectedDebounce.value,
    duetParticipation: selectedDuetParticipation.value,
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

    <ClientOnly>
      <template #fallback>
        <div class="mt-4 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10" aria-hidden="true">
          <div class="min-h-[420px] animate-pulse rounded-2xl border border-line bg-surface" />
          <div class="flex flex-col gap-3">
            <div class="h-28 animate-pulse rounded-2xl border border-line bg-surface" />
            <div class="h-16 animate-pulse rounded-2xl border border-line bg-surface" />
            <div class="h-20 animate-pulse rounded-2xl border border-line bg-surface" />
          </div>
        </div>
      </template>

      <div class="mt-4 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
      <LobbySongCard :song="song" class="animate-rise" />

      <div class="flex flex-col gap-5 animate-rise [animation-delay:80ms]">
        <GameModeSelector v-model="selectedMode" :has-instrumental="hasInstrumental" />

        <KaraokeModeBanner
          v-if="isKaraokeMode"
          :mode="selectedMode === 'duet' ? 'duet' : 'karaoke'"
          :has-instrumental="hasInstrumental"
          :is-searching="isSearching"
        />

        <DuetParticipationSelector
          v-if="selectedMode === 'duet'"
          v-model="selectedDuetParticipation"
        />

        <div v-if="!isKaraokeMode">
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

        <PauseModeSelector v-if="!isKaraokeMode" v-model="selectedPauseMode" />

        <div v-if="!isKaraokeMode" class="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
              <p class="mt-0.5 text-xs text-fg-muted">
                {{ isKaraokeMode ? "Lyrics stay on screen · Esc to leave" : "Space to pause · Esc to leave" }}
              </p>
            </div>
            <AppButton size="lg" @click="handleStart">
              <PhPlay :size="16" weight="fill" aria-hidden="true" />
              {{ isKaraokeMode ? "Sing" : "Start" }}
            </AppButton>
          </div>
        </div>
      </div>
    </div>
    </ClientOnly>
  </div>
</template>
