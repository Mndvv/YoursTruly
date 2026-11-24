<script setup lang="ts">
import type { useGameplaySession } from "../../composables/useGameplaySession";
import LyricDisplay from "../player/LyricDisplay.vue";
import ChoiceGrid from "./ChoiceGrid.vue";
import GameplayBanner from "./GameplayBanner.vue";
import ScoreBar from "./ScoreBar.vue";
import WriteInput from "./WriteInput.vue";

interface Props {
  game: ReturnType<typeof useGameplaySession>;
  isPaused: boolean;
  bannerNotice: string | null;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  (e: "replay"): void;
  (e: "resume"): void;
  (e: "cycle-pause"): void;
}>();

function onSolveCheck(solved: boolean) {
  if (solved) emit("resume");
}
</script>

<template>
  <div class="w-full flex flex-col gap-2">
    <ScoreBar
      :score="game.score.value"
      :streak="game.streak.value"
      :difficulty="game.difficulty.value"
      :pause-mode="game.pauseMode.value"
      :game-mode="game.gameMode.value"
      :success-count="game.successCount.value"
      :fail-count="game.failCount.value"
      :ignore-symbols="game.ignoreSymbols.value"
      :debounce-double-letters="game.debounceDoubleLetters.value"
      @cycle-pause-mode="$emit('cycle-pause')"
      @change-mode="(m) => game.gameMode.value = m"
      @toggle-ignore-symbols="() => game.ignoreSymbols.value = !game.ignoreSymbols.value"
      @toggle-debounce="() => game.debounceDoubleLetters.value = !game.debounceDoubleLetters.value"
    />

    <GameplayBanner
      :banner-notice="bannerNotice"
      :is-paused="isPaused"
      @replay="$emit('replay')"
    />

    <LyricDisplay
      :active-line="game.activeLine.value"
      :active-word-id="game.activeWord.value?.id"
      :gap-ids="game.gapIds.value"
      :solved-gap-ids="game.solvedGapIds.value"
      :failed-gap-ids="game.failedGapIds.value"
      :current-hint="game.currentHint.value"
      :is-game-active="true"
    />

    <div class="flex flex-col items-center justify-center py-2">
      <WriteInput
        v-if="game.gameMode.value === 'write'"
        :model-value="game.currentInput.value"
        :has-error="game.inputHasError.value"
        :target-word="game.activeWord.value?.text"
        :debounce-double-letters="game.debounceDoubleLetters.value"
        @update:model-value="(val) => { game.onInputChange(val); onSolveCheck(true); }"
        @submit="onSolveCheck(game.submitAnswer(false))"
        @replay="$emit('replay')"
        @hint="game.giveHint"
      />
      <ChoiceGrid
        v-else
        :choices="game.activeChoices.value"
        :wrong-choices="game.wrongChoices.value"
        @select="(c) => onSolveCheck(game.selectChoice(c))"
        @hint="game.giveHint"
      />
    </div>
  </div>
</template>
