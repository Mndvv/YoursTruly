<script setup lang="ts">
import { computed, ref } from "vue";
import CatalogToolbar from "../../components/catalog/CatalogToolbar.vue";
import SongGrid from "../../components/catalog/SongGrid.vue";
import HeroSection from "../../components/home/HeroSection.vue";
import HowItWorks from "../../components/home/HowItWorks.vue";
import StatsBand from "../../components/home/StatsBand.vue";
import { useCatalog } from "./useCatalog";

const {
  songs,
  isLoading,
  error,
  notice,
  isDeletingId,
  isImporting,
  isExporting,
  loadSongs,
  importCatalogue,
  exportCatalogue,
  onDeleteSong,
} = useCatalog();

const search = ref("");
const language = ref("all");
const fileInput = ref<HTMLInputElement | null>(null);

const languages = computed(() =>
  [...new Set(songs.value.map((song) => song.languageCode.toLowerCase()))].sort(),
);

const filteredSongs = computed(() => {
  const query = search.value.trim().toLowerCase();
  return songs.value.filter((song) => {
    const matchesLanguage =
      language.value === "all" || song.languageCode.toLowerCase() === language.value;
    const matchesQuery =
      !query ||
      song.title.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query);
    return matchesLanguage && matchesQuery;
  });
});

const hasFilters = computed(() => search.value.trim() !== "" || language.value !== "all");
const totalPlays = computed(() => songs.value.reduce((sum, song) => sum + song.playCount, 0));

function clearFilters() {
  search.value = "";
  language.value = "all";
}

async function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  await importCatalogue(file);
  input.value = "";
}
</script>

<template>
  <div>
    <HeroSection />

    <StatsBand
      :tracks="songs.length"
      :languages="languages.length"
      :plays="totalPlays"
      :loading="isLoading"
    />

    <section id="catalog" class="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16">
      <CatalogToolbar
        v-model:search="search"
        v-model:language="language"
        :song-count="songs.length"
        :result-count="filteredSongs.length"
        :languages="languages"
        :importing="isImporting"
        :exporting="isExporting"
        @import="fileInput?.click()"
        @export="exportCatalogue"
      />
      <input ref="fileInput" type="file" accept=".json" class="hidden" @change="onFileChange" />

      <p
        v-if="notice"
        role="status"
        class="mt-6 rounded-xl border border-ok-line bg-ok-soft px-4 py-3 text-sm font-medium text-ok-fg"
      >
        {{ notice }}
      </p>

      <div class="mt-8">
        <SongGrid
          :songs="filteredSongs"
          :loading="isLoading"
          :error="error"
          :has-filters="hasFilters"
          :deleting-id="isDeletingId"
          @retry="loadSongs"
          @clear-filters="clearFilters"
          @delete="onDeleteSong"
        />
      </div>
    </section>

    <HowItWorks />
  </div>
</template>
