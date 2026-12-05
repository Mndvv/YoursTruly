<script setup lang="ts">
import { PhDownloadSimple, PhMagnifyingGlass, PhUploadSimple, PhX } from "@phosphor-icons/vue";
import AppButton from "../ui/AppButton.vue";

const props = defineProps<{
  songCount: number;
  resultCount: number;
  languages: string[];
  search: string;
  language: string;
  importing?: boolean;
  exporting?: boolean;
}>();

defineEmits<{
  (e: "update:search", value: string): void;
  (e: "update:language", value: string): void;
  (e: "import"): void;
  (e: "export"): void;
}>();

const languageLabel = (code: string) => (code === "all" ? "All" : languageName(code));
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="font-display text-3xl font-semibold tracking-[-0.03em] text-fg-strong sm:text-4xl">
          The catalog
        </h2>
        <p class="mt-1 text-sm text-fg-muted">
          <span class="tnum">{{ resultCount }}</span> of
          <span class="tnum">{{ songCount }}</span> tracks timed word by word.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <AppButton size="sm" variant="secondary" :loading="exporting" :disabled="songCount === 0" @click="$emit('export')">
          <PhDownloadSimple :size="15" weight="bold" aria-hidden="true" /> Export
        </AppButton>
        <AppButton size="sm" variant="secondary" :loading="importing" @click="$emit('import')">
          <PhUploadSimple :size="15" weight="bold" aria-hidden="true" /> Import
        </AppButton>
        <NuxtLink
          to="/studio"
          class="inline-flex min-h-10 items-center rounded-full bg-brand-strong px-4 text-xs font-semibold text-brand-on transition-colors duration-150 hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Add a song
        </NuxtLink>
      </div>
    </div>

    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <label class="relative block w-full lg:max-w-xs">
        <span class="sr-only">Search the catalog</span>
        <PhMagnifyingGlass
          :size="17"
          class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-faint"
          aria-hidden="true"
        />
        <input
          :value="props.search"
          type="search"
          placeholder="Search title or artist"
          class="h-11 w-full rounded-full border border-line bg-surface pl-10 pr-10 text-sm text-fg placeholder:text-fg-faint transition-colors duration-150 focus:border-brand-line focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          @input="$emit('update:search', ($event.target as HTMLInputElement).value)"
        />
        <button
          v-if="search"
          type="button"
          class="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-fg-faint transition-colors hover:bg-surface-2 hover:text-fg-strong"
          aria-label="Clear search"
          @click="$emit('update:search', '')"
        >
          <PhX :size="14" weight="bold" />
        </button>
      </label>

      <div class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 lg:justify-end" role="group" aria-label="Filter by language">
        <button
          v-for="code in ['all', ...languages]"
          :key="code"
          type="button"
          :aria-pressed="language === code"
          class="inline-flex min-h-10 shrink-0 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          :class="
            language === code
              ? 'border-brand-line bg-brand-soft text-brand-fg'
              : 'border-line bg-surface text-fg-muted hover:border-line-strong hover:text-fg-strong'
          "
          @click="$emit('update:language', code)"
        >
          {{ languageLabel(code) }}
        </button>
      </div>
    </div>
  </div>
</template>
