<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  tracks: number;
  languages: number;
  plays: number;
  loading?: boolean;
}>();

const stats = computed(() => [
  { label: "Tracks timed", value: props.tracks.toLocaleString() },
  { label: "Languages", value: props.languages.toLocaleString() },
  { label: "Rounds played", value: props.plays.toLocaleString() },
]);
</script>

<template>
  <section aria-label="Catalog statistics" class="border-b border-line bg-surface/50">
    <dl class="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-line px-4 sm:px-6">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="flex min-h-[5.25rem] flex-col justify-between px-3 py-6 first:pl-0 sm:px-6"
      >
        <dt class="text-xs font-semibold uppercase leading-tight tracking-[0.1em] text-fg-faint sm:tracking-[0.12em]">
          {{ stat.label }}
        </dt>
        <dd class="font-display text-2xl font-semibold leading-none tracking-[-0.02em] text-fg-strong tnum sm:text-3xl">
          <span v-if="loading" class="inline-block h-7 w-12 animate-pulse rounded bg-surface-2 align-middle" aria-hidden="true" />
          <template v-else>{{ stat.value }}</template>
        </dd>
      </div>
    </dl>
  </section>
</template>
