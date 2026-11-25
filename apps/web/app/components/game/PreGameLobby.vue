<script setup lang="ts">
import {
  PhArrowLeft,
  PhCheck,
  PhMicrophoneStage,
  PhPencilSimple,
  PhPlay,
  PhShieldCheck,
  PhTextbox,
} from "@phosphor-icons/vue";
import type { SongDetailDto } from "@yourstruly/contracts";
import type { DifficultyLevel, PauseMode } from "@yourstruly/core";
import { computed, ref } from "vue";
import { useInstrumentalAutoFetch } from "../../composables/useInstrumentalAutoFetch";
import AppButton from "../ui/AppButton.vue";
import GameModeSelector, { type PlayMode } from "./GameModeSelector.vue";
import PauseModeSelector from "./PauseModeSelector.vue";

interface Props {
  song: SongDetailDto;
  initialMode?: PlayMode;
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

export interface StartPayload {
  mode: PlayMode;
  difficulty: DifficultyLevel;
  pauseMode: PauseMode;
  ignoreSymbols: boolean;
  debounceDoubleLetters: boolean;
}
const emit = defineEmits<(e: "start", config: StartPayload) => void>();

const selectedMode = ref<PlayMode>(props.initialMode);
const selectedDifficulty = ref<DifficultyLevel>(props.initialDifficulty);
const selectedPauseMode = ref<PauseMode>(props.initialPauseMode);
const selectedIgnoreSymbols = ref(props.initialIgnoreSymbols);
const selectedDebounce = ref(props.initialDebounceDoubleLetters);
const { instrumentalId, isSearching } = useInstrumentalAutoFetch(props.song);

const isKaraokeMode = computed(
  () => selectedMode.value === "karaoke" || selectedMode.value === "duet",
);

const difficultyOptions: Array<{ level: DifficultyLevel; label: string; badge: string }> = [
  { level: "beginner", label: "Beginner", badge: "10% Gaps" },
  { level: "intermediate", label: "Intermediate", badge: "25% Gaps" },
  { level: "advanced", label: "Advanced", badge: "50% Gaps" },
  { level: "expert", label: "Expert", badge: "100% Gaps" },
];

function handleStart() {
  emit("start", {
    mode: selectedMode.value,
    difficulty: selectedDifficulty.value,
    pauseMode: isKaraokeMode.value ? "continuous" : selectedPauseMode.value,
    ignoreSymbols: selectedIgnoreSymbols.value,
    debounceDoubleLetters: selectedDebounce.value,
  });
}
</script>

<template>
  <div class="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-4">
    <!-- Song header card -->
    <div class="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-center gap-4">
      <img
        :src="`https://i.ytimg.com/vi/${song.youtubeId}/mqdefault.jpg`"
        :alt="song.title"
        class="w-24 sm:w-28 aspect-video object-cover rounded-xl border border-gray-800 shrink-0"
        width="320"
        height="180"
      />
      <div class="flex-1 min-w-0">
        <span class="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-violet-950 text-violet-300 border border-violet-800 mb-1">
          {{ song.languageCode.toUpperCase() }}
        </span>
        <h1 class="text-base sm:text-lg font-bold text-white truncate">{{ song.title }}</h1>
        <p class="text-xs text-gray-400 truncate">{{ song.artist }}</p>
      </div>
    </div>

    <!-- 1. Game & Karaoke Mode -->
    <GameModeSelector
      v-model="selectedMode"
      :has-instrumental="Boolean(instrumentalId || song.instrumentalYoutubeId)"
    />

    <!-- Karaoke Mode info banner -->
    <div
      v-if="isKaraokeMode"
      class="p-3.5 rounded-xl border border-violet-500/30 bg-violet-950/30 flex items-center gap-3 text-xs text-gray-300"
    >
      <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300 shrink-0">
        <PhMicrophoneStage :size="18" weight="bold" aria-hidden="true" />
      </div>
      <div>
        <p class="font-semibold text-white">
          {{ selectedMode === 'duet' ? 'Duet Mode Active' : 'Full Karaoke Active' }}
        </p>
        <p class="text-[11px]">
          <span v-if="instrumentalId || song.instrumentalYoutubeId" class="text-emerald-400 font-medium">
            Clean instrumental track linked (no vocals).
          </span>
          <span v-else-if="isSearching" class="text-amber-400 animate-pulse">
            Searching YouTube for instrumental backing track...
          </span>
          <span v-else class="text-indigo-300">
            Guide Vocal Fallback Mode (soft vocal volume).
          </span>
        </p>
      </div>
    </div>

    <!-- 2. Difficulty (Only for gameplay mode) -->
    <div v-if="!isKaraokeMode" class="flex flex-col gap-1.5">
      <label class="text-xs font-semibold text-gray-400">2. Difficulty Level</label>
      <div class="grid grid-cols-2 gap-2">
        <button
          v-for="opt in difficultyOptions"
          :key="opt.level"
          type="button"
          class="p-2.5 rounded-xl border-2 text-left transition flex items-center justify-between min-h-[52px]"
          :class="[selectedDifficulty === opt.level ? 'border-violet-500 bg-violet-950/40 text-white' : 'border-gray-800 bg-gray-900 text-gray-300']"
          @click="selectedDifficulty = opt.level"
        >
          <div>
            <span class="font-bold text-xs text-white">{{ opt.label }}</span>
            <span class="text-[10px] font-mono ml-1.5 text-gray-400">{{ opt.badge }}</span>
          </div>
          <PhCheck v-if="selectedDifficulty === opt.level" :size="14" weight="bold" class="text-violet-400 shrink-0 ml-1" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- 3. Pause mode (Only for gameplay mode) -->
    <PauseModeSelector v-if="!isKaraokeMode" v-model="selectedPauseMode" />

    <!-- Preferences (Only for gameplay mode) -->
    <div v-if="!isKaraokeMode" class="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <label class="flex items-center gap-2.5 p-2.5 bg-gray-900 border border-gray-800 rounded-xl cursor-pointer hover:border-gray-700 transition min-h-[52px]">
        <input v-model="selectedIgnoreSymbols" type="checkbox" class="w-4 h-4 rounded text-violet-600 bg-gray-800 border-gray-700 shrink-0" />
        <div class="flex-1 text-xs flex items-center gap-1.5">
          <PhTextbox :size="14" weight="bold" aria-hidden="true" class="text-gray-400 shrink-0" />
          <div>
            <span class="font-bold text-white block">Ignore Symbols</span>
            <span class="text-gray-400 text-[10px]">dont matches don't</span>
          </div>
        </div>
      </label>
      <label class="flex items-center gap-2.5 p-2.5 bg-gray-900 border border-gray-800 rounded-xl cursor-pointer hover:border-gray-700 transition min-h-[52px]">
        <input v-model="selectedDebounce" type="checkbox" class="w-4 h-4 rounded text-violet-600 bg-gray-800 border-gray-700 shrink-0" />
        <div class="flex-1 text-xs flex items-center gap-1.5">
          <PhShieldCheck :size="14" weight="bold" aria-hidden="true" class="text-gray-400 shrink-0" />
          <div>
            <span class="font-bold text-white block">Anti-Chatter</span>
            <span class="text-gray-400 text-[10px]">Filter double letters like 'llike'</span>
          </div>
        </div>
      </label>
    </div>

    <div class="flex flex-col gap-2 pt-1">
      <AppButton size="lg" variant="primary" class="w-full" @click="handleStart">
        <PhPlay :size="18" weight="fill" aria-hidden="true" />
        {{ isKaraokeMode ? 'Start Sing-Along' : 'Start Playing' }}
      </AppButton>
      <div class="flex items-center justify-between px-1">
        <NuxtLink to="/" class="text-xs text-gray-500 hover:text-gray-300 flex items-center gap-1 min-h-[36px]">
          <PhArrowLeft :size="13" weight="bold" aria-hidden="true" />
          Song Catalog
        </NuxtLink>
        <NuxtLink :to="`/studio?id=${song.id}`" class="text-xs text-violet-400 hover:text-violet-300 font-semibold flex items-center gap-1 min-h-[36px]">
          <PhPencilSimple :size="13" weight="bold" aria-hidden="true" />
          Edit in Sync Studio
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
