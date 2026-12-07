<script setup lang="ts">
import { PhCheck, PhMicrophoneStage, PhPenNib, PhSquaresFour, PhUsers } from "@phosphor-icons/vue";
import { computed } from "vue";

export type PlayMode = "choice" | "write" | "karaoke" | "duet";

interface Props {
  modelValue: PlayMode;
  hasInstrumental?: boolean;
}
const props = withDefaults(defineProps<Props>(), { hasInstrumental: false });
defineEmits<(e: "update:modelValue", value: PlayMode) => void>();

const modes = [
  { id: "choice" as const, label: "Choice", desc: "Tap 1 of 4 words", icon: PhSquaresFour },
  { id: "write" as const, label: "Write", desc: "Type, auto-submit", icon: PhPenNib },
  { id: "karaoke" as const, label: "Karaoke", desc: "Sing the whole song", icon: PhMicrophoneStage },
  { id: "duet" as const, label: "Duet", desc: "Two singers, turns", icon: PhUsers },
];

const isSinging = computed(() => props.modelValue === "karaoke" || props.modelValue === "duet");
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p id="mode-label" class="text-xs font-semibold uppercase tracking-[0.14em] text-fg-faint">
        {{ isSinging ? "Sing" : "Play" }}
      </p>
      <span
        v-if="hasInstrumental"
        class="inline-flex items-center gap-1 rounded-full border border-ok-line/70 bg-ok-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-ok-fg"
      >
        Instrumental ready
      </span>
    </div>

    <div class="grid grid-cols-2 gap-2" role="radiogroup" aria-labelledby="mode-label">
      <button
        v-for="mode in modes"
        :key="mode.id"
        type="button"
        role="radio"
        :aria-checked="modelValue === mode.id"
        class="group flex min-h-16 items-center gap-2.5 rounded-xl border p-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        :class="
          modelValue === mode.id
            ? 'border-brand bg-brand-soft'
            : 'border-line bg-surface hover:border-line-strong hover:bg-surface-2'
        "
        @click="$emit('update:modelValue', mode.id)"
      >
        <component
          :is="mode.icon"
          :size="18"
          weight="bold"
          aria-hidden="true"
          class="shrink-0"
          :class="modelValue === mode.id ? 'text-brand-fg' : 'text-fg-faint'"
        />
        <span class="min-w-0">
          <span
            class="block text-sm font-semibold"
            :class="modelValue === mode.id ? 'text-fg-strong' : 'text-fg'"
          >
            {{ mode.label }}
          </span>
          <span class="mt-0.5 block truncate text-xs text-fg-muted">{{ mode.desc }}</span>
        </span>
        <PhCheck
          v-if="modelValue === mode.id"
          :size="15"
          weight="bold"
          class="ml-auto shrink-0 text-brand-fg"
          aria-hidden="true"
        />
      </button>
    </div>
  </div>
</template>
