<script setup lang="ts">
import { PhCheckCircle, PhSpinner } from "@phosphor-icons/vue";

interface Props {
  isInstrumentalActive: boolean;
  isSearching: boolean;
  guideVocalVolume: number;
}

defineProps<Props>();
defineEmits<(e: "update:guideVocalVolume", volume: number) => void>();
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-2 text-xs">
    <div
      v-if="isInstrumentalActive"
      class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-600/50 text-emerald-300 font-medium"
    >
      <PhCheckCircle :size="14" weight="fill" />
      <span>Clean Instrumental Video Active (No vocals)</span>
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
  </div>
</template>
