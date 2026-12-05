<script setup lang="ts">
import { PhArrowClockwise, PhMagnifyingGlass } from "@phosphor-icons/vue";
import type { SongSummaryDto } from "@yourstruly/contracts";
import AppButton from "../ui/AppButton.vue";
import SongCard from "./SongCard.vue";

defineProps<{
  songs: SongSummaryDto[];
  loading?: boolean;
  error?: string | null;
  hasFilters?: boolean;
  deletingId?: string | null;
}>();

const emit = defineEmits<{
  (e: "retry"): void;
  (e: "clear-filters"): void;
  (e: "delete", id: string, title: string): void;
}>();

const skeletons = [0, 1, 2, 3, 4, 5];
</script>

<template>
  <div aria-live="polite" :aria-busy="loading || undefined">
    <!-- Loading: skeleton keeps the final grid rhythm, no layout shift -->
    <div v-if="loading" class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="n in skeletons"
        :key="n"
        class="overflow-hidden rounded-2xl border border-line bg-surface"
        aria-hidden="true"
      >
        <div class="aspect-[16/10] animate-pulse bg-surface-2" />
        <div class="space-y-3 p-4">
          <div class="h-5 w-3/4 animate-pulse rounded bg-surface-2" />
          <div class="h-4 w-1/2 animate-pulse rounded bg-surface-2" />
          <div class="h-4 w-1/3 animate-pulse rounded bg-surface-2" />
        </div>
      </div>
    </div>

    <div
      v-else-if="error"
      class="flex flex-col items-start gap-4 rounded-2xl border border-danger-line bg-danger-soft p-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <h3 class="font-display text-lg font-semibold text-danger-fg">The catalog did not load</h3>
        <p class="mt-1 text-sm text-danger-fg/90">{{ error }}</p>
      </div>
      <AppButton variant="secondary" @click="emit('retry')">
        <PhArrowClockwise :size="16" weight="bold" aria-hidden="true" />
        Try again
      </AppButton>
    </div>

    <!-- Filtered to nothing: keep the query, offer a way back -->
    <div
      v-else-if="songs.length === 0 && hasFilters"
      class="rounded-2xl border border-dashed border-line-strong bg-surface/60 px-6 py-14 text-center"
    >
      <PhMagnifyingGlass :size="26" class="mx-auto text-fg-faint" aria-hidden="true" />
      <h3 class="mt-3 font-display text-xl font-semibold text-fg-strong">No track matches that</h3>
      <p class="mx-auto mt-1 max-w-sm text-sm text-fg-muted">
        Try a shorter search, or browse every language in the catalog.
      </p>
      <div class="mt-5 flex justify-center">
        <AppButton variant="secondary" @click="emit('clear-filters')">Clear filters</AppButton>
      </div>
    </div>

    <!-- Empty catalog: explains why and gives the next action -->
    <div
      v-else-if="songs.length === 0"
      class="rounded-2xl border border-dashed border-line-strong bg-surface/60 px-6 py-14 text-center"
    >
      <h3 class="font-display text-xl font-semibold text-fg-strong">Nothing synced yet</h3>
      <p class="mx-auto mt-1 max-w-sm text-sm text-fg-muted">
        A track needs word-level timing before it can be played. Add one in the sync studio, or
        import a catalogue you already exported.
      </p>
      <div class="mt-5 flex justify-center">
        <NuxtLink
          to="/studio"
          class="inline-flex min-h-11 items-center rounded-full bg-brand-strong px-5 text-sm font-semibold text-brand-on transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Open the sync studio
        </NuxtLink>
      </div>
    </div>

    <ul v-else class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="song in songs" :key="song.id" class="animate-rise">
        <SongCard
          :song="song"
          :is-deleting="deletingId === song.id"
          @delete="(id, title) => emit('delete', id, title)"
        />
      </li>
    </ul>
  </div>
</template>
