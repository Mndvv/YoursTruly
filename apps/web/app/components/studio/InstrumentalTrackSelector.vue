<script setup lang="ts">
import { PhArrowsClockwise, PhCheckCircle, PhMicrophoneStage, PhSpinnerGap, PhX } from "@phosphor-icons/vue";
import { ref } from "vue";

interface Props {
  modelValue: string | null;
  isFinding?: boolean;
}
const props = defineProps<Props>();
const emit = defineEmits<{
  (e: "update:modelValue", value: string | null): void;
  (e: "retry"): void;
}>();

const isEditing = ref(false);
const customInput = ref(props.modelValue || "");

function saveCustom() {
  const match = customInput.value.match(
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|^)([a-zA-Z0-9_-]{11})/,
  );
  const id = match ? match[1] : customInput.value.trim();
  emit("update:modelValue", id || null);
  isEditing.value = false;
}

function clearInstrumental() {
  customInput.value = "";
  emit("update:modelValue", null);
  isEditing.value = false;
}
</script>

<template>
  <section class="rounded-2xl border border-line bg-surface p-4 shadow-card">
    <div class="mb-2 flex items-start justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <div class="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-brand-fg">
          <PhMicrophoneStage :size="16" weight="bold" aria-hidden="true" />
        </div>
        <div>
          <h4 class="text-xs font-semibold text-fg-strong">Karaoke instrumental</h4>
          <p class="text-[11px] text-fg-muted">Used to strip vocals in karaoke and duet modes</p>
        </div>
      </div>

      <div class="flex items-center gap-1">
        <button
          v-if="!isFinding && !isEditing"
          type="button"
          class="inline-flex min-h-9 items-center rounded-lg px-2 text-[11px] font-semibold text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          @click="isEditing = true"
        >
          {{ modelValue ? "Change" : "Add custom" }}
        </button>
        <button
          v-if="!isFinding"
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          title="Re-scan for instrumental"
          aria-label="Re-scan for instrumental"
          @click="$emit('retry')"
        >
          <PhArrowsClockwise :size="14" weight="bold" aria-hidden="true" />
        </button>
      </div>
    </div>

    <div
      v-if="!isEditing && modelValue"
      class="flex items-center justify-between gap-2 rounded-lg border border-ok-line/50 bg-ok-soft px-2.5 py-2 text-ok-fg"
    >
      <div class="flex min-w-0 items-center gap-2 text-xs font-medium">
        <PhCheckCircle :size="16" weight="fill" class="shrink-0" aria-hidden="true" />
        <span class="truncate">Linked <code class="font-mono text-[11px]">{{ modelValue }}</code></span>
      </div>
      <button
        type="button"
        class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-surface-2 hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        title="Unlink instrumental"
        aria-label="Unlink instrumental"
        @click="clearInstrumental"
      >
        <PhX :size="14" weight="bold" aria-hidden="true" />
      </button>
    </div>

    <div
      v-else-if="isFinding"
      class="flex items-center gap-2 py-1 text-xs font-medium text-accent-fg"
      role="status"
    >
      <PhSpinnerGap :size="14" weight="bold" class="animate-spin" aria-hidden="true" />
      Searching YouTube for a matching instrumental…
    </div>

    <p v-else-if="!isEditing" class="py-1 text-xs text-fg-muted">
      No instrumental linked yet. Karaoke falls back to a live vocal filter.
    </p>

    <form v-if="isEditing" class="mt-2 flex flex-wrap items-center gap-2" @submit.prevent="saveCustom">
      <label class="sr-only" for="instrumental-input">Instrumental YouTube URL or ID</label>
      <input
        id="instrumental-input"
        v-model="customInput"
        type="text"
        placeholder="YouTube URL or 11-character ID"
        class="min-h-10 flex-1 rounded-lg border border-line bg-surface-2 px-3 text-xs text-fg placeholder:text-fg-faint focus:border-brand focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
      />
      <button
        type="submit"
        class="inline-flex min-h-10 items-center rounded-lg bg-brand px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Save
      </button>
      <button
        type="button"
        class="inline-flex min-h-10 items-center rounded-lg px-2 text-xs font-medium text-fg-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        @click="isEditing = false"
      >
        Cancel
      </button>
    </form>
  </section>
</template>
