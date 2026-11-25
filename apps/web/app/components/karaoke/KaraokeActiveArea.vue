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
}

const props = defineProps<Props>();
defineEmits<(e: "exit") => void>();

const {
  primaryRef,
  instrumentalRef,
  isPaused,
  useInstrumental,
  duetModeType,
  effectiveInstrumentalId,
  isArtistDuet,
  isInstrumentalActive,
  isSearching,
  instrumentalFailed,
  primaryVol,
  instrumentalVol,
  activeVideoId,
  currentLine,
  nextLine,
  activeDuetSinger,
  currentTimeMs,
  onTimeUpdate,
  onPlayerReady,
  onInstrumentalError,
  onPrimaryError,
} = useKaraokeSession(props.song, props.gameMode);
</script>

<template>
  <div class="w-full max-w-4xl mx-auto px-4 py-4 sm:py-6 flex flex-col gap-4">
    <!-- Top Bar -->
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-2 min-w-0">
        <button
          type="button"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-xs font-semibold text-gray-300 hover:text-white transition"
          @click="$emit('exit')"
        >
          <PhArrowLeft :size="14" weight="bold" />
          <span>Exit</span>
        </button>
        <div class="truncate">
          <h2 class="text-sm sm:text-base font-bold text-white truncate">{{ song.title }}</h2>
          <p class="text-xs text-gray-400 truncate">{{ song.artist }}</p>
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          v-if="gameMode === 'duet'"
          type="button"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition"
          :class="[
            isArtistDuet
              ? 'bg-violet-950/90 border-violet-500/60 text-violet-200'
              : 'bg-emerald-950/80 border-emerald-600/50 text-emerald-300',
          ]"
          @click="duetModeType = isArtistDuet ? 'full_instrumental' : 'artist_duet'"
        >
          <PhUserSwitch :size="13" weight="bold" />
          <span>{{ isArtistDuet ? "Duet with Artist" : "2 Live Humans" }}</span>
        </button>

        <button
          v-else-if="effectiveInstrumentalId"
          type="button"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition"
          :class="[
            useInstrumental
              ? 'bg-emerald-950/80 border-emerald-600/50 text-emerald-300'
              : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-gray-200',
          ]"
          @click="useInstrumental = !useInstrumental"
        >
          <PhMusicNotes :size="13" weight="bold" />
          <span>{{ useInstrumental ? "Instrumental" : "Original" }}</span>
        </button>

        <div class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-950/80 border border-violet-700/50 text-violet-300 text-xs font-semibold">
          <component :is="gameMode === 'duet' ? PhUsers : PhMicrophoneStage" :size="14" weight="bold" />
          <span>{{ gameMode === 'duet' ? 'Duet' : 'Solo' }}</span>
        </div>
      </div>
    </div>

    <!-- Video Players -->
    <div class="w-full flex justify-center">
      <div class="w-full max-w-[480px] relative">
        <!-- Primary: original artist video -->
        <YouTubePlayer
          ref="primaryRef"
          :video-id="activeVideoId"
          :start-ms="song.videoStartMs"
          :end-ms="song.videoEndMs"
          :volume="isArtistDuet && effectiveInstrumentalId ? undefined : 100"
          :is-paused="isPaused"
          autoplay
          show-controls
          @timeupdate="onTimeUpdate"
          @play="isPaused = false; onPlayerReady()"
          @pause="isPaused = true"
          @ended="$emit('exit')"
          @error="onPrimaryError"
        />
        <!-- Secondary: hidden instrumental player (Duet with Artist only) -->
        <div
          v-if="isArtistDuet && effectiveInstrumentalId"
          class="w-0 h-0 overflow-hidden absolute opacity-0 pointer-events-none"
        >
          <YouTubePlayer
            ref="instrumentalRef"
            :video-id="effectiveInstrumentalId"
            :start-ms="song.videoStartMs"
            :end-ms="song.videoEndMs"
            :volume="undefined"
            :is-paused="isPaused"
            autoplay
            @error="onInstrumentalError"
          />
        </div>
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
