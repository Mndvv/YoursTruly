<script setup lang="ts">
import { PhArrowsClockwise, PhCheck, PhHandPalm, PhPlay } from "@phosphor-icons/vue";
import type { PauseMode } from "@yourstruly/core";

interface Props {
  modelValue: PauseMode;
}

defineProps<Props>();

const emit = defineEmits<(e: "update:modelValue", mode: PauseMode) => void>();

const pauseOptions: Array<{ mode: PauseMode; label: string; desc: string; icon: unknown }> = [
  {
    mode: "verse_loop",
    label: "Verse loop",
    desc: "Replays the verse and rewinds if you miss a word.",
    icon: PhArrowsClockwise,
  },
  {
    mode: "strict",
    label: "Strict pause",
    desc: "Stops the video at every missing word.",
    icon: PhHandPalm,
  },
  {
    mode: "continuous",
    label: "Continuous",
    desc: "Never stops. Missed words count against you.",
    icon: PhPlay,
  },
];
</script>

<template>
  <div class="flex flex-col gap-2">
    <div>
      <p id="pause-label" class="text-xs font-semibold uppercase tracking-[0.14em] text-fg-faint">
        When you miss a word
      </p>
      <p class="mt-1 text-xs text-fg-muted">How the song reacts between rounds.</p>
    </div>
    <div class="flex flex-col gap-1.5" role="radiogroup" aria-labelledby="pause-label">
      <button
        v-for="p in pauseOptions"
        :key="p.mode"
        type="button"
        role="radio"
        :aria-checked="modelValue === p.mode"
        class="flex min-h-[54px] items-center gap-3 rounded-xl border bg-surface px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        :class="modelValue === p.mode ? 'border-brand bg-brand-soft' : 'border-line hover:border-line-strong hover:bg-surface-2'"
        @click="emit('update:modelValue', p.mode)"
      >
        <component :is="p.icon" :size="16" weight="bold" aria-hidden="true" class="shrink-0" :class="modelValue === p.mode ? 'text-brand-fg' : 'text-fg-faint'" />
        <div class="min-w-0">
          <div class="text-xs font-semibold" :class="modelValue === p.mode ? 'text-fg-strong' : 'text-fg'">{{ p.label }}</div>
          <p class="mt-0.5 text-xs leading-snug text-fg-muted">{{ p.desc }}</p>
        </div>
        <PhCheck v-if="modelValue === p.mode" :size="15" weight="bold" class="ml-auto shrink-0 text-brand-fg" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>
