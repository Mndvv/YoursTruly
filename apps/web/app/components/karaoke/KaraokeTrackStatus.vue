<script setup lang="ts">
import {
  PhCheckCircle,
  PhMicrophoneStage,
  PhSparkle,
  PhSpinner,
  PhUsers,
  PhWarningCircle,
} from "@phosphor-icons/vue";

interface Props {
  isInstrumentalActive: boolean;
  isSearching: boolean;
  instrumentalFailed?: boolean;
  gameMode?: "karaoke" | "duet";
  isArtistDuet?: boolean;
  activeDuetSinger?: 1 | 2 | "both" | "interlude" | null;
}

withDefaults(defineProps<Props>(), {
  instrumentalFailed: false,
  gameMode: "karaoke",
  isArtistDuet: false,
  activeDuetSinger: null,
});
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-2 text-xs">
    <!-- Active Duet with Real Artist status -->
    <template v-if="isArtistDuet">
      <div
        v-if="activeDuetSinger === 1"
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 font-semibold shadow-md"
      >
        <PhMicrophoneStage :size="15" weight="bold" />
        <span>Artist's Turn — Real Vocals & Instruments (100%)</span>
      </div>

      <div
        v-else-if="activeDuetSinger === 2"
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-violet-950/90 border border-violet-500/60 text-violet-200 font-bold shadow-lg shadow-violet-900/40 animate-pulse"
      >
        <PhSparkle :size="15" weight="fill" class="text-amber-300" />
        <span>Your Turn — Vocals Stripped, Instruments at 100%!</span>
      </div>

      <div
        v-else-if="activeDuetSinger === 'both'"
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-950/80 border border-amber-500/50 text-amber-300 font-semibold shadow-md"
      >
        <PhUsers :size="15" weight="bold" />
        <span>Both Sing Together — Unison Harmony (100%)</span>
      </div>

      <div
        v-else
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-900/80 border border-gray-800 text-gray-400 font-medium"
      >
        <span>Musical Interlude (100% Instruments)</span>
      </div>
    </template>

    <!-- Solo Karaoke / Clean Instrumental mode -->
    <template v-else>
      <div
        v-if="isInstrumentalActive"
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-950/70 border border-emerald-600/50 text-emerald-300 font-semibold shadow-md"
      >
        <PhCheckCircle :size="15" weight="fill" />
        <span>Clean Studio Instrumental Active (100% Music, Zero Vocals)</span>
      </div>

      <div
        v-else-if="isSearching"
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-950/70 border border-amber-600/50 text-amber-300 font-medium animate-pulse"
      >
        <PhSpinner :size="15" class="animate-spin" />
        <span>Searching YouTube for clean instrumental...</span>
      </div>

      <div
        v-else-if="instrumentalFailed"
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-950/70 border border-amber-600/50 text-amber-300 font-medium"
      >
        <PhWarningCircle :size="15" weight="bold" />
        <span>Instrumental unavailable — playing original track</span>
      </div>

      <div
        v-else
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-violet-950/70 border border-violet-600/50 text-violet-300 font-semibold"
      >
        <span>100% Continuous Music Active</span>
      </div>
    </template>
  </div>
</template>
