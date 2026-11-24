<script setup lang="ts">
import { PhArrowLeft, PhGear } from "@phosphor-icons/vue";
import type { SongDetailDto } from "@yourstruly/contracts";
import type { PauseMode } from "@yourstruly/core";
import { computed, ref } from "vue";
import type { PlayMode } from "../../components/game/GameModeSelector.vue";
import GameplayGameArea from "../../components/game/GameplayGameArea.vue";
import MobileKeyboardToolbar from "../../components/game/MobileKeyboardToolbar.vue";
import PreGameLobby, { type StartPayload } from "../../components/game/PreGameLobby.vue";
import KaraokeActiveArea from "../../components/karaoke/KaraokeActiveArea.vue";
import YouTubePlayer from "../../components/player/YouTubePlayer.vue";
import { useGameplaySession } from "../../composables/useGameplaySession";
import { useVirtualKeyboard } from "../../composables/useVirtualKeyboard";

const props = defineProps<{ song: SongDetailDto }>();
const game = useGameplaySession(props.song);
const { isKeyboardOpen, keyboardHeight, dismissKeyboard } = useVirtualKeyboard();

const isGameStarted = ref(false);
const isPaused = ref(false);
const activePlayMode = ref<PlayMode>("choice");
const bannerNotice = ref<string | null>(null);
const playerRef = ref<{ pause: () => void; play: () => void; seekTo: (s: number) => void } | null>(
  null,
);

const isKaraokeMode = computed(
  () => activePlayMode.value === "karaoke" || activePlayMode.value === "duet",
);

function showBanner(msg: string, ms = 2200) {
  bannerNotice.value = msg;
  setTimeout(() => {
    bannerNotice.value = null;
  }, ms);
}

function checkResumeAfterSolve(solved: boolean) {
  if (solved && isPaused.value && !game.activeWord.value) {
    isPaused.value = false;
    playerRef.value?.play();
  }
}

function onStartGame(c: StartPayload) {
  activePlayMode.value = c.mode;
  if (c.mode === "write" || c.mode === "choice") {
    game.gameMode.value = c.mode;
  }
  game.difficulty.value = c.difficulty;
  game.pauseMode.value = c.pauseMode;
  game.ignoreSymbols.value = c.ignoreSymbols;
  game.debounceDoubleLetters.value = c.debounceDoubleLetters;
  isGameStarted.value = true;
  isPaused.value = false;
}

function onTimeUpdate(timeMs: number) {
  if (!isGameStarted.value || isKaraokeMode.value) return;
  game.onPlaybackTick(timeMs, {
    onAutoPause: () => {
      isPaused.value = true;
      playerRef.value?.pause();
    },
    onRewindVerse: (toMs) => {
      playerRef.value?.seekTo(toMs / 1000);
      showBanner("Verse Rewind: Rewinding line to retry missed lyrics!");
      checkResumeAfterSolve(game.submitAnswer(true));
    },
    onSkipVerse: () => showBanner("Verse Skipped: Max retries reached, continuing song!", 2500),
  });
  checkResumeAfterSolve(false);
}

function cyclePauseMode() {
  const modes: PauseMode[] = ["verse_loop", "strict", "continuous"];
  game.pauseMode.value = modes[(modes.indexOf(game.pauseMode.value) + 1) % modes.length];
}

function replayCurrentLine() {
  const start = game.activeLine.value?.startMs;
  if (start !== null && start !== undefined) {
    playerRef.value?.seekTo(start / 1000);
    isPaused.value = false;
    playerRef.value?.play();
  }
}
</script>

<template>
  <PreGameLobby
    v-if="!isGameStarted"
    :song="song"
    :initial-mode="activePlayMode"
    :initial-difficulty="game.difficulty.value"
    :initial-pause-mode="game.pauseMode.value"
    :initial-ignore-symbols="game.ignoreSymbols.value"
    :initial-debounce-double-letters="game.debounceDoubleLetters.value"
    @start="onStartGame"
  />

  <KaraokeActiveArea
    v-else-if="isKaraokeMode"
    :song="song"
    :game-mode="activePlayMode as ('karaoke' | 'duet')"
    @exit="isGameStarted = false"
  />

  <div
    v-else
    class="max-w-3xl mx-auto px-3 sm:px-4 py-2 flex flex-col gap-2 sm:gap-2.5 transition-all duration-200"
    :style="{ paddingBottom: isKeyboardOpen ? `${keyboardHeight}px` : '0.5rem' }"
  >
    <div class="flex items-center justify-between">
      <NuxtLink to="/" class="text-xs text-gray-400 hover:text-white flex items-center gap-1 font-medium min-h-[32px]">
        <PhArrowLeft :size="13" weight="bold" aria-hidden="true" />
        Exit Game
      </NuxtLink>
      <button
        type="button"
        class="text-xs text-violet-400 hover:text-violet-300 font-semibold px-2.5 py-1 rounded-lg bg-gray-900 border border-gray-800 flex items-center gap-1.5 min-h-[32px]"
        @click="isGameStarted = false"
      >
        <PhGear :size="13" weight="bold" aria-hidden="true" />
        Change Difficulty / Mode
      </button>
    </div>

    <!-- Video Player -->
    <div class="w-full flex justify-center">
      <div class="w-full max-w-[380px] sm:max-w-[440px] aspect-video">
        <YouTubePlayer
          ref="playerRef"
          :video-id="song.youtubeId"
          :start-ms="song.videoStartMs"
          :end-ms="song.videoEndMs"
          :is-paused="isPaused"
          :autoplay="true"
          :show-controls="false"
          :disable-scrubbing="true"
          :is-blurred="Boolean(song.lyricsData?.isLyricVideo)"
          @timeupdate="onTimeUpdate"
        />
      </div>
    </div>

    <!-- Gameplay Area (Score, Banner, Lyrics, Write/Choice Input) -->
    <GameplayGameArea
      :game="game"
      :is-paused="isPaused"
      :banner-notice="bannerNotice"
      @replay="replayCurrentLine"
      @resume="checkResumeAfterSolve(true)"
      @cycle-pause="cyclePauseMode"
    />

    <!-- Floating Virtual Keyboard Toolbar on Mobile -->
    <MobileKeyboardToolbar v-if="isKeyboardOpen" @dismiss="dismissKeyboard" />
  </div>
</template>
