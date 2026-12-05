<script setup lang="ts">
import { PhHeadphones, PhPencilSimple, PhPlay, PhTrash } from "@phosphor-icons/vue";
import type { SongSummaryDto } from "@yourstruly/contracts";
import { computed, ref } from "vue";

const props = defineProps<{ song: SongSummaryDto; isDeleting?: boolean }>();
const emit = defineEmits<(e: "delete", id: string, title: string) => void>();

const thumbnailFailed = ref(false);
const language = computed(() => languageName(props.song.languageCode));
const initial = computed(() => props.song.title.trim().charAt(0).toUpperCase() || "♪");
</script>

<template>
  <article
    class="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-line-strong hover:shadow-lift focus-within:border-brand-line"
  >
    <NuxtLink
      :to="`/game/${song.id}`"
      class="relative block aspect-[16/10] overflow-hidden bg-gradient-to-br from-brand-soft via-surface-2 to-surface-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
      :aria-label="`Play ${song.title} by ${song.artist}`"
    >
      <span
        class="absolute inset-0 flex items-center justify-center font-display text-6xl font-semibold text-brand-fg"
        aria-hidden="true"
      >{{ initial }}</span>
      <img
        v-if="!thumbnailFailed"
        :src="`https://i.ytimg.com/vi/${song.youtubeId}/hqdefault.jpg`"
        :alt="`Cover for ${song.title}`"
        class="absolute inset-0 size-full object-cover text-transparent transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        loading="lazy"
        width="480"
        height="360"
        @error="thumbnailFailed = true"
      />

      <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" aria-hidden="true" />

      <span
        class="absolute left-3 top-3 rounded-full border border-line/60 bg-surface/95 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-fg backdrop-blur"
      >
        {{ language }}
      </span>

      <span
        class="absolute bottom-3 right-3 flex size-11 items-center justify-center rounded-full bg-accent text-accent-ink shadow-lift transition-transform duration-200 ease-out group-hover:scale-105 group-focus-within:scale-105"
        aria-hidden="true"
      >
        <PhPlay :size="16" weight="fill" class="translate-x-px" />
      </span>
    </NuxtLink>

    <div class="flex flex-1 flex-col p-4">
      <h2 class="font-display text-lg font-semibold leading-snug tracking-[-0.015em] text-fg-strong">
        <NuxtLink :to="`/game/${song.id}`" class="line-clamp-1 rounded transition-colors hover:text-brand-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          {{ song.title }}
        </NuxtLink>
      </h2>
      <p class="mt-0.5 line-clamp-1 text-sm text-fg-muted">{{ song.artist }}</p>

      <div class="mt-auto flex items-center justify-between gap-2 border-t border-line/70 pt-3">
        <span class="flex items-center gap-1.5 text-xs text-fg-faint tnum">
          <PhHeadphones :size="14" aria-hidden="true" />
          {{ song.playCount }} {{ song.playCount === 1 ? "round" : "rounds" }}
        </span>

        <div class="flex items-center">
          <NuxtLink
            :to="`/studio?id=${song.id}`"
            class="inline-flex size-11 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-surface-2 hover:text-brand-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
            :aria-label="`Edit ${song.title} in the sync studio`"
            title="Edit in Sync Studio"
          >
            <PhPencilSimple :size="17" weight="bold" aria-hidden="true" />
          </NuxtLink>
          <button
            type="button"
            :disabled="isDeleting"
            class="inline-flex size-11 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-danger-soft hover:text-danger-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand disabled:opacity-50"
            :aria-label="isDeleting ? `Deleting ${song.title}` : `Delete ${song.title}`"
            title="Delete track"
            @click="emit('delete', song.id, song.title)"
          >
            <PhTrash :size="17" weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  </article>
</template>
