<script setup lang="ts">
import { PhMicrophoneStage, PhMusicNotes, PhSpinnerGap, PhUsers } from "@phosphor-icons/vue";
import { computed } from "vue";

interface Props {
  mode: "karaoke" | "duet";
  hasInstrumental: boolean;
  isSearching: boolean;
}
const props = defineProps<Props>();

const headline = computed(() => (props.mode === "duet" ? "Duet mode" : "Full karaoke"));

const state = computed(() => {
  if (props.hasInstrumental) {
    return {
      tone: "ok" as const,
      label: "Clean instrumental linked",
      detail: "No vocals on the backing track.",
    };
  }
  if (props.isSearching) {
    return {
      tone: "wait" as const,
      label: "Finding an instrumental",
      detail: "Searching YouTube for a backing track…",
    };
  }
  return {
    tone: "warn" as const,
    label: "Guide vocal fallback",
    detail: "No instrumental yet — vocals play at a soft volume.",
  };
});
</script>

<template>
  <div
    class="flex items-start gap-3 rounded-2xl border p-3.5"
    :class="{
      'border-ok-line/60 bg-ok-soft/50': state.tone === 'ok',
      'border-accent-line/60 bg-accent-soft/50': state.tone === 'wait',
      'border-info-line/50 bg-surface-2': state.tone === 'warn',
    }"
  >
    <div
      class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
      :class="{
        'bg-ok/15 text-ok-fg': state.tone === 'ok',
        'bg-accent/15 text-accent-fg': state.tone === 'wait',
        'bg-info/15 text-info': state.tone === 'warn',
      }"
    >
      <component
        :is="mode === 'duet' ? PhUsers : PhMicrophoneStage"
        :size="18"
        weight="bold"
        aria-hidden="true"
      />
    </div>
    <div class="min-w-0 text-xs">
      <p class="font-semibold text-fg-strong">
        {{ headline }} · {{ mode === "duet" ? "pass the mic between lines" : "lyrics stay on screen" }}
      </p>
      <p class="mt-0.5 flex items-center gap-1.5 font-medium" :class="{
        'text-ok-fg': state.tone === 'ok',
        'text-accent-fg': state.tone === 'wait',
        'text-info': state.tone === 'warn',
      }">
        <PhSpinnerGap
          v-if="state.tone === 'wait'"
          :size="12"
          weight="bold"
          class="animate-spin"
          aria-hidden="true"
        />
        <PhMusicNotes v-else :size="12" weight="bold" aria-hidden="true" />
        {{ state.label }}
      </p>
      <p class="mt-0.5 text-fg-muted">{{ state.detail }}</p>
    </div>
  </div>
</template>
