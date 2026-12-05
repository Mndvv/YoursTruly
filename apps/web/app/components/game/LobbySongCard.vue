<script setup lang="ts">
import { PhPencilSimple } from "@phosphor-icons/vue";
import type { SongDetailDto } from "@yourstruly/contracts";
import { onMounted, ref, useTemplateRef } from "vue";

const props = defineProps<{ song: SongDetailDto }>();
const coverFailed = ref(false);
const cover = useTemplateRef<HTMLImageElement>("cover");

// The cover can fail before hydration (eagerly loaded in the SSR HTML), so the
// error event never reaches Vue; check the decoded image once mounted.
onMounted(() => {
  if (cover.value?.complete && cover.value.naturalWidth === 0) coverFailed.value = true;
});
</script>

<template>
  <div>
    <div class="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
      <div class="relative aspect-video overflow-hidden bg-gradient-to-br from-brand-soft via-surface-2 to-surface-3">
        <span
          class="absolute inset-0 flex items-center justify-center font-display text-7xl font-semibold text-brand-fg"
          aria-hidden="true"
        >
          {{ props.song.title.charAt(0) }}
        </span>
        <img
          v-if="!coverFailed"
          ref="cover"
          :src="`https://i.ytimg.com/vi/${props.song.youtubeId}/hqdefault.jpg`"
          :alt="`Cover for ${props.song.title}`"
          class="absolute inset-0 size-full object-cover text-transparent"
          width="480"
          height="360"
          @error="coverFailed = true"
        />
        <span class="absolute left-3 top-3 rounded-full border border-line/60 bg-surface/95 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.1em] text-fg backdrop-blur">
          {{ languageName(props.song.languageCode) }}
        </span>
      </div>
      <div class="p-5">
        <h1 class="font-display text-2xl font-semibold leading-tight tracking-[-0.03em] text-fg-strong sm:text-3xl">
          {{ props.song.title }}
        </h1>
        <p class="mt-1 text-sm text-fg-muted">{{ props.song.artist }}</p>
        <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line/70 pt-4 text-xs text-fg-faint">
          <span class="tnum">{{ props.song.lyricsData.lines.length }} lines</span>
          <span class="tnum">{{ props.song.playCount }} rounds played</span>
          <NuxtLink
            :to="`/studio?id=${props.song.id}`"
            class="ml-auto inline-flex min-h-9 items-center gap-1 font-semibold text-brand-fg transition-colors hover:text-fg-strong"
          >
            <PhPencilSimple :size="13" weight="bold" aria-hidden="true" />
            Edit timing
          </NuxtLink>
        </div>
      </div>
    </div>
    <p class="mt-4 hidden text-sm leading-relaxed text-fg-muted lg:block">
      The words you miss come back next round, so a verse you fumble today is a verse you can sing
      tomorrow.
    </p>
  </div>
</template>
