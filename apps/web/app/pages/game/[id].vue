<script setup lang="ts">
import type { SongDetailDto } from "@yourstruly/contracts";
import GameplayContainer from "../../features/gameplay/GameplayContainer.vue";

const route = useRoute();
const config = useRuntimeConfig();
const songId = String(route.params.id);

const { data: song, error } = await useFetch<SongDetailDto>(
  `${config.public.apiBase}/api/songs/${songId}`,
);

useHead({
  title: () => (song.value ? `Play ${song.value.title} — YoursTruly` : "Play Song — YoursTruly"),
});
</script>

<template>
  <div v-if="error" class="mx-auto max-w-md px-4 py-20 text-center">
    <h1 class="font-display text-2xl font-semibold text-fg-strong">This track is not here</h1>
    <p class="mt-2 text-sm text-fg-muted">It may have been removed, or the link is mistyped.</p>
    <NuxtLink
      to="/"
      class="mt-6 inline-flex min-h-11 items-center rounded-full bg-brand-strong px-5 text-sm font-semibold text-brand-on transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      Back to the catalog
    </NuxtLink>
  </div>
  <GameplayContainer v-else-if="song" :song="song" />
</template>
