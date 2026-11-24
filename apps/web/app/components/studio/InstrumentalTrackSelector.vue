<script setup lang="ts">
import { PhArrowsClockwise, PhCheckCircle, PhMicrophoneStage, PhX } from "@phosphor-icons/vue";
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
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|^)([a-zA-Z0-9_-]{11})/,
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
  <div class="rounded-xl border border-border bg-card p-4 transition-colors">
    <div class="flex items-center justify-between mb-2">
      <div class="flex items-center gap-2">
        <div class="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <PhMicrophoneStage :size="16" weight="bold" aria-hidden="true" />
        </div>
        <div>
          <h4 class="text-xs font-semibold text-foreground">Karaoke Instrumental Track</h4>
          <p class="text-[11px] text-muted-foreground">Auto-detected for vocal removal in Karaoke Mode</p>
        </div>
      </div>

      <div class="flex items-center gap-1.5">
        <button
          v-if="!isFinding && !isEditing"
          type="button"
          class="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-md hover:bg-muted/50"
          @click="isEditing = true"
        >
          <span>{{ modelValue ? "Change" : "Add custom" }}</span>
        </button>
        <button
          v-if="!isFinding"
          type="button"
          class="p-1 rounded-md text-muted-foreground hover:text-foreground transition-colors"
          title="Re-scan for instrumental"
          @click="$emit('retry')"
        >
          <PhArrowsClockwise :size="14" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!-- Active auto-detected or set instrumental -->
    <div v-if="!isEditing && modelValue" class="flex items-center justify-between p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
      <div class="flex items-center gap-2 text-xs font-medium">
        <PhCheckCircle :size="16" weight="fill" class="shrink-0" />
        <span class="truncate">Linked: <code class="font-mono">{{ modelValue }}</code></span>
      </div>
      <button
        type="button"
        class="text-xs text-muted-foreground hover:text-rose-400 transition-colors p-1"
        title="Unlink instrumental"
        @click="clearInstrumental"
      >
        <PhX :size="14" />
      </button>
    </div>

    <!-- Searching status -->
    <div v-else-if="isFinding" class="flex items-center gap-2 text-xs text-muted-foreground py-1 font-medium">
      <PhArrowsClockwise :size="14" class="animate-spin text-primary" />
      <span>Searching for matching instrumental track on YouTube...</span>
    </div>

    <!-- No instrumental yet -->
    <div v-else-if="!isEditing" class="text-xs text-muted-foreground py-1">
      <span>No instrumental linked. Will fall back to real-time Web Audio vocal filter.</span>
    </div>

    <!-- Custom editor input -->
    <div v-if="isEditing" class="flex items-center gap-2 mt-2">
      <input
        v-model="customInput"
        type="text"
        placeholder="Instrumental YouTube URL or ID..."
        class="flex-1 px-3 py-1.5 text-xs rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
      />
      <button
        type="button"
        class="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
        @click="saveCustom"
      >
        Save
      </button>
      <button
        type="button"
        class="px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        @click="isEditing = false"
      >
        Cancel
      </button>
    </div>
  </div>
</template>
