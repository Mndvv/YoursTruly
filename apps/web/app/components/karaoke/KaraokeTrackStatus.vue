<script setup lang="ts">
import {
  PhCheckCircle,
  PhMicrophoneStage,
  PhSparkle,
  PhSpinnerGap,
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
  <div class="flex flex-wrap items-center justify-center gap-2 text-xs" role="status" aria-live="polite">
    <template v-if="isArtistDuet">
      <div
        v-if="activeDuetSinger === 1"
        class="inline-flex items-center gap-1.5 rounded-full border border-info-line/50 bg-info/10 px-3 py-1.5 font-semibold text-info"
      >
        <PhMicrophoneStage :size="14" weight="bold" aria-hidden="true" />
        Artist's turn — real vocals
      </div>
      <div
        v-else-if="activeDuetSinger === 2"
        class="inline-flex items-center gap-1.5 rounded-full border border-brand-line bg-brand-soft px-3 py-1.5 font-bold text-brand-fg animate-pulse"
      >
        <PhSparkle :size="14" weight="fill" class="text-accent" aria-hidden="true" />
        Your turn — vocals stripped
      </div>
      <div
        v-else-if="activeDuetSinger === 'both'"
        class="inline-flex items-center gap-1.5 rounded-full border border-accent-line/70 bg-accent/10 px-3 py-1.5 font-semibold text-accent-fg"
      >
        <PhUsers :size="14" weight="bold" aria-hidden="true" />
        Both singing — unison
      </div>
      <div
        v-else
        class="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1.5 font-medium text-fg-muted"
      >
        Interlude — instruments only
      </div>
    </template>

    <template v-else>
      <div
        v-if="isInstrumentalActive"
        class="inline-flex items-center gap-1.5 rounded-full border border-ok-line/60 bg-ok-soft px-3 py-1.5 font-semibold text-ok-fg"
      >
        <PhCheckCircle :size="14" weight="fill" aria-hidden="true" />
        Clean instrumental · zero vocals
      </div>
      <div
        v-else-if="isSearching"
        class="inline-flex items-center gap-1.5 rounded-full border border-accent-line/70 bg-accent/10 px-3 py-1.5 font-medium text-accent-fg"
      >
        <PhSpinnerGap :size="14" weight="bold" class="animate-spin" aria-hidden="true" />
        Finding a clean instrumental…
      </div>
      <div
        v-else-if="instrumentalFailed"
        class="inline-flex items-center gap-1.5 rounded-full border border-accent-line/70 bg-accent/10 px-3 py-1.5 font-medium text-accent-fg"
      >
        <PhWarningCircle :size="14" weight="bold" aria-hidden="true" />
        Instrumental unavailable — original track
      </div>
      <div
        v-else
        class="inline-flex items-center gap-1.5 rounded-full border border-brand-line bg-brand-soft px-3 py-1.5 font-semibold text-brand-fg"
      >
        Continuous music · guide vocals
      </div>
    </template>
  </div>
</template>
