<script setup lang="ts">
import {
  PhCheckCircle,
  PhMicrophoneStage,
  PhSparkle,
  PhSpinner,
  PhUsers,
} from "@phosphor-icons/vue";

interface Props {
  isInstrumentalActive: boolean;
  isSearching: boolean;
  guideVocalVolume: number;
  gameMode?: "karaoke" | "duet";
  isArtistDuet?: boolean;
  activeDuetSinger?: 1 | 2 | "both" | "interlude" | null;
  duetDuckVolume?: number;
}

withDefaults(defineProps<Props>(), {
  gameMode: "karaoke",
  isArtistDuet: false,
  activeDuetSinger: null,
  duetDuckVolume: 0,
});

defineEmits<{
  (e: "update:guideVocalVolume", volume: number): void;
  (e: "update:duetDuckVolume", volume: number): void;
}>();
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-2 text-xs">
    <!-- Active Duet with Real Artist status -->
    <template v-if="isArtistDuet">
      <div
        v-if="activeDuetSinger === 1"
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 font-semibold"
      >
        <PhMicrophoneStage :size="14" weight="bold" />
        <span>Artist's Turn — Original Vocals (100%)</span>
      </div>

      <div
        v-else-if="activeDuetSinger === 2"
        class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/80 border border-violet-500/50 text-violet-300 font-semibold shadow-lg shadow-violet-900/30"
      >
        <PhSparkle :size="14" weight="fill" class="text-amber-300" />
        <span>Your Turn!</span>
        <div class="inline-flex items-center gap-1 bg-black/50 rounded p-0.5 border border-violet-800/40">
          <button
            type="button"
            class="px-1.5 py-0.5 rounded text-[10px] font-semibold transition"
            :class="duetDuckVolume === 0 ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-white'"
            @click="$emit('update:duetDuckVolume', 0)"
          >
            Mute 0%
          </button>
          <button
            type="button"
            class="px-1.5 py-0.5 rounded text-[10px] font-semibold transition"
            :class="duetDuckVolume === 30 ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-white'"
            @click="$emit('update:duetDuckVolume', 30)"
          >
            Soft 30%
          </button>
          <button
            type="button"
            class="px-1.5 py-0.5 rounded text-[10px] font-semibold transition"
            :class="duetDuckVolume === 100 ? 'bg-violet-600 text-white' : 'text-gray-400 hover:text-white'"
            @click="$emit('update:duetDuckVolume', 100)"
          >
            Full 100%
          </button>
        </div>
      </div>

      <div
        v-else-if="activeDuetSinger === 'both'"
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/50 text-amber-300 font-semibold"
      >
        <PhUsers :size="14" weight="bold" />
        <span>Both Sing Together — Unison Harmony</span>
      </div>

      <div
        v-else
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-900/80 border border-gray-800 text-gray-400 font-medium"
      >
        <span>Musical Interlude</span>
      </div>
    </template>

    <!-- Solo Karaoke / Clean Instrumental mode -->
    <template v-else>
      <div
        v-if="isInstrumentalActive"
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-600/50 text-emerald-300 font-medium"
      >
        <PhCheckCircle :size="14" weight="fill" />
        <span>Clean Instrumental Track (No vocals)</span>
      </div>

      <div
        v-else-if="isSearching"
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/70 border border-amber-600/50 text-amber-300 font-medium animate-pulse"
      >
        <PhSpinner :size="14" class="animate-spin" />
        <span>Searching YouTube for clean instrumental...</span>
      </div>

      <div
        v-else
        class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/70 border border-indigo-700/50 text-indigo-200"
      >
        <span class="font-medium text-[11px]">Guide Vocal Ducking:</span>
        <div class="inline-flex items-center gap-1 bg-black/40 rounded-md p-0.5 border border-indigo-800/40">
          <button
            type="button"
            class="px-2 py-0.5 rounded text-[10px] font-semibold transition"
            :class="guideVocalVolume === 0 ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'"
            @click="$emit('update:guideVocalVolume', 0)"
          >
            Mute (0%)
          </button>
          <button
            type="button"
            class="px-2 py-0.5 rounded text-[10px] font-semibold transition"
            :class="guideVocalVolume === 30 ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'"
            @click="$emit('update:guideVocalVolume', 30)"
          >
            Soft (30%)
          </button>
          <button
            type="button"
            class="px-2 py-0.5 rounded text-[10px] font-semibold transition"
            :class="guideVocalVolume === 100 ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'"
            @click="$emit('update:guideVocalVolume', 100)"
          >
            Full (100%)
          </button>
        </div>
      </div>
    </template>
  </div>
</template>
