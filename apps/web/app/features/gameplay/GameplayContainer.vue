<script setup lang="ts">
import { PhArrowLeft, PhGear } from "@phosphor-icons/vue";
import type { SongDetailDto } from "@yourstruly/contracts";
import type { DifficultyLevel, PauseMode } from "@yourstruly/core";
import { computed, ref } from "vue";
import type { PlayMode } from "../../components/game/GameModeSelector.vue";
import GameplayGameArea from "../../components/game/GameplayGameArea.vue";
import MobileKeyboardToolbar from "../../components/game/MobileKeyboardToolbar.vue";
import PreGameLobby from "../../components/game/PreGameLobby.vue";
import KaraokeActiveArea from "../../components/karaoke/KaraokeActiveArea.vue";
import YouTubePlayer from "../../components/player/YouTubePlayer.vue";
import { useGameplaySession } from "../../composables/useGameplaySession";
import { useVirtualKeyboard } from "../../composables/useVirtualKeyboard";

const props = defineProps<{ song: SongDetailDto }>();
const game = useGameplaySession(props.song);
const { isKeyboardOpen, keyboardHeight, dismissKeyboard } = useVirtualKeyboard();

const isGameStarted = ref(false);
const router = useRouter();
const isPaused = ref(false);
const bannerNotice = ref<string | null>(null);
const activePlayMode = ref<PlayMode>("choice");
const activeDuetParticipation = ref<number>(50);
const playerRef = ref<{ pause: () => void; play: () => void; seekTo: (s: number) => void } | null>(
  null,
);

const isKaraoke = computed(
  () => activePlayMode.value === "karaoke" || activePlayMode.value === "duet",
);

function exitToCatalog() {
  playerRef.value?.pause();
  isGameStarted.value = false;
  router.push("/");
}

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

interface StartConfig {
  mode: PlayMode;
  difficulty: DifficultyLevel;
  pauseMode: PauseMode;
  ignoreSymbols?: boolean;
  debounceDoubleLetters?: boolean;
  duetParticipation?: number;
}

function onStartGame(c: StartConfig) {
  activePlayMode.value = c.mode;
  if (c.duetParticipation !== undefined) activeDuetParticipation.value = c.duetParticipation;
  if (c.mode !== "karaoke" && c.mode !== "duet") game.gameMode.value = c.mode;
  game.difficulty.value = c.difficulty;
  game.pauseMode.value = c.pauseMode;
  if (c.ignoreSymbols !== undefined) game.ignoreSymbols.value = c.ignoreSymbols;
  if (c.debounceDoubleLetters !== undefined)
    game.debounceDoubleLetters.value = c.debounceDoubleLetters;
  isGameStarted.value = true;
  isPaused.value = false;
}

function onTimeUpdate(timeMs: number) {
  if (!isGameStarted.value || isKaraoke.value) return;
  game.onPlaybackTick(timeMs, {
    onAutoPause: () => {
      isPaused.value = true;
      playerRef.value?.pause();
    },
    onRewindVerse: (toMs) => {
      playerRef.value?.seekTo(toMs / 1000);
      showBanner("Verse rewind: retrying the line you missed");
      checkResumeAfterSolve(game.submitAnswer(true));
    },
    onSkipVerse: () => showBanner("Verse skipped: retry limit reached", 2500),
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
    :initial-duet-participation="activeDuetParticipation"
    @start="onStartGame"
  />

  <KaraokeActiveArea
    v-else-if="isKaraoke"
    :song="song"
    :game-mode="activePlayMode === 'duet' ? 'duet' : 'karaoke'"
    :duet-participation="activeDuetParticipation"
    @exit="exitToCatalog"
  />

  <div
    v-else
    class="mx-auto flex max-w-3xl flex-col gap-2 px-3 py-2 transition-all duration-200 sm:gap-2.5 sm:px-4"
    :style="{ paddingBottom: isKeyboardOpen ? `${keyboardHeight}px` : '0.5rem' }"
  >
    <div class="flex items-center justify-between">
      <button
        type="button"
        class="flex min-h-11 items-center gap-1.5 rounded-full border-0 bg-transparent px-1 text-xs font-medium text-fg-muted transition-colors hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        @click="exitToCatalog"
      >
        <PhArrowLeft :size="13" weight="bold" aria-hidden="true" />
        Exit Game
      </button>
      <button
        type="button"
        class="flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-xs font-semibold text-fg-muted transition-colors hover:border-line-strong hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        @click="isGameStarted = false"
      >
        <PhGear :size="13" weight="bold" aria-hidden="true" />
        Change Difficulty / Mode
      </button>
    </div>

    <div class="flex w-full justify-center">
      <div
        class="aspect-video w-full max-w-[380px] overflow-hidden rounded-2xl border border-line bg-black shadow-lift sm:max-w-[440px]"
      >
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

    <GameplayGameArea
      :game="game"
      :is-paused="isPaused"
      :banner-notice="bannerNotice"
      @replay="replayCurrentLine"
      @resume="checkResumeAfterSolve(true)"
      @cycle-pause="cyclePauseMode"
    />

    <MobileKeyboardToolbar v-if="isKeyboardOpen" @dismiss="dismissKeyboard" />
  </div>
</template>
