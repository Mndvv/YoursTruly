<script setup lang="ts">
import {
  PhArrowLeft,
  PhMicrophoneStage,
  PhMusicNotes,
  PhUserSwitch,
  PhUsers,
} from "@phosphor-icons/vue";
import type { SongDetailDto } from "@yourstruly/contracts";
import { useKaraokeSession } from "../../composables/useKaraokeSession";
import YouTubePlayer from "../player/YouTubePlayer.vue";
import KaraokeTeleprompter from "./KaraokeTeleprompter.vue";
import KaraokeTrackStatus from "./KaraokeTrackStatus.vue";

interface Props {
  song: SongDetailDto;
  gameMode: "karaoke" | "duet";
  duetParticipation?: number;
}

const props = withDefaults(defineProps<Props>(), {
  duetParticipation: 50,
});
defineEmits<(e: "exit") => void>();

const {
  primaryRef,
  instrumentalRef,
  isPaused,
  useInstrumental,
  duetModeType,
  effectiveInstrumentalId,
  primaryVol,
  instrumentalVol,
  isArtistDuet,
  isInstrumentalActive,
  isSearching,
  instrumentalFailed,
  activeVideoId,
  currentLine,
  nextLine,
  activeDuetSinger,
  currentTimeMs,
  onTimeUpdate,
  onPlayerReady,
  onInstrumentalReady,
  onInstrumentalError,
  onPrimaryError,
} = useKaraokeSession(props.song, props.gameMode, props.duetParticipation);
</script>

<template>
  <div class="mx-auto flex w-full max-w-4xl flex-col gap-3 px-4 py-4 sm:gap-4 sm:py-6">
    <div class="flex items-center justify-between gap-3">
      <div class="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          class="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-semibold text-fg-muted transition-colors hover:border-line-strong hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          @click="$emit('exit')"
        >
          <PhArrowLeft :size="14" weight="bold" aria-hidden="true" />
          Exit
        </button>
        <div class="min-w-0">
          <h1 class="truncate text-sm font-bold text-fg-strong sm:text-base">{{ song.title }}</h1>
          <p class="truncate text-xs text-fg-muted">{{ song.artist }}</p>
        </div>
      </div>

      <div class="flex shrink-0 items-center gap-2">
        <button
          v-if="gameMode === 'duet'"
          type="button"
          class="inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          :class="isArtistDuet ? 'border-brand-line bg-brand-soft text-brand-fg' : 'border-ok-line/60 bg-ok-soft text-ok-fg'"
          @click="duetModeType = isArtistDuet ? 'full_instrumental' : 'artist_duet'"
        >
          <PhUserSwitch :size="13" weight="bold" aria-hidden="true" />
          {{ isArtistDuet ? "Duet with artist" : "Two humans" }}
        </button>

        <button
          v-else-if="effectiveInstrumentalId"
          type="button"
          class="inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          :class="useInstrumental ? 'border-ok-line/60 bg-ok-soft text-ok-fg' : 'border-line bg-surface text-fg-muted hover:text-fg'"
          @click="useInstrumental = !useInstrumental"
        >
          <PhMusicNotes :size="13" weight="bold" aria-hidden="true" />
          {{ useInstrumental ? "Instrumental" : "Original" }}
        </button>

        <span
          class="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-brand-soft px-3 text-xs font-semibold text-brand-fg"
        >
          <component
            :is="gameMode === 'duet' ? PhUsers : PhMicrophoneStage"
            :size="14"
            weight="bold"
            aria-hidden="true"
          />
          {{ gameMode === "duet" ? "Duet" : "Solo" }}
        </span>
      </div>
    </div>

    <div class="relative mx-auto w-full max-w-[480px]">
      <div class="aspect-video overflow-hidden rounded-2xl border border-line bg-black shadow-lift">
        <YouTubePlayer
          ref="primaryRef"
          :video-id="activeVideoId"
          :start-ms="song.videoStartMs"
          :end-ms="song.videoEndMs"
          :volume="isArtistDuet ? primaryVol : 100"
          :is-paused="isPaused"
          autoplay
          show-controls
          @timeupdate="onTimeUpdate"
          @ready="onPlayerReady"
          @play="isPaused = false; onPlayerReady()"
          @pause="isPaused = true"
          @ended="$emit('exit')"
          @error="onPrimaryError"
        />
      </div>

      <div
        v-if="isArtistDuet && effectiveInstrumentalId"
        class="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0"
        aria-hidden="true"
      >
        <YouTubePlayer
          ref="instrumentalRef"
          :video-id="effectiveInstrumentalId"
          :start-ms="song.videoStartMs"
          :end-ms="song.videoEndMs"
          :volume="instrumentalVol"
          :is-paused="isPaused"
          autoplay
          @ready="onInstrumentalReady"
          @error="onInstrumentalError"
        />
      </div>
    </div>

    <KaraokeTrackStatus
      :is-instrumental-active="isInstrumentalActive"
      :is-searching="isSearching"
      :instrumental-failed="instrumentalFailed"
      :game-mode="gameMode"
      :is-artist-duet="isArtistDuet"
      :active-duet-singer="activeDuetSinger"
    />

    <KaraokeTeleprompter
      :current-line="currentLine"
      :next-line="nextLine"
      :current-time-ms="currentTimeMs"
      :is-duet-mode="gameMode === 'duet'"
    />
  </div>
</template>
