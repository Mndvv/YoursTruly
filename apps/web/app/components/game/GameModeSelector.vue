<script setup lang="ts">
import { PhCheck, PhMicrophoneStage, PhPenNib, PhSquaresFour, PhUsers } from "@phosphor-icons/vue";

export type PlayMode = "choice" | "write" | "karaoke" | "duet";

interface Props {
  modelValue: PlayMode;
  hasInstrumental?: boolean;
}

defineProps<Props>();
defineEmits<(e: "update:modelValue", value: PlayMode) => void>();

const modes = [
  {
    id: "choice" as const,
    label: "Choice Mode",
    desc: "Tap 1 of 4 choices",
    icon: PhSquaresFour,
  },
  {
    id: "write" as const,
    label: "Write Mode",
    desc: "Auto-submit typing",
    icon: PhPenNib,
  },
  {
    id: "karaoke" as const,
    label: "Full Karaoke",
    desc: "Solo sing-along",
    icon: PhMicrophoneStage,
  },
  {
    id: "duet" as const,
    label: "Duet Mode",
    desc: "2-Player turn singing",
    icon: PhUsers,
  },
];
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <div class="flex items-center justify-between">
      <label class="text-xs font-semibold text-gray-400">1. Game & Karaoke Mode</label>
      <span
        v-if="hasInstrumental"
        class="text-[10px] font-semibold text-emerald-400 bg-emerald-950/80 border border-emerald-700/50 px-2 py-0.5 rounded-full"
      >
        Instrumental Ready
      </span>
    </div>

    <div class="grid grid-cols-2 gap-2.5">
      <button
        v-for="m in modes"
        :key="m.id"
        type="button"
        class="p-2.5 sm:p-3 rounded-xl border-2 text-left transition flex items-center justify-between min-h-[58px]"
        :class="[
          modelValue === m.id
            ? 'border-violet-500 bg-violet-950/40 text-white'
            : 'border-gray-800 bg-gray-900 text-gray-300 hover:border-gray-700',
        ]"
        @click="$emit('update:modelValue', m.id)"
      >
        <div class="flex items-center gap-2 min-w-0">
          <component
            :is="m.icon"
            :size="16"
            weight="bold"
            aria-hidden="true"
            class="shrink-0"
            :class="[modelValue === m.id ? 'text-violet-400' : 'text-gray-400']"
          />
          <div class="truncate">
            <div class="font-bold text-xs sm:text-sm truncate">{{ m.label }}</div>
            <p class="text-[10px] text-gray-400 truncate">{{ m.desc }}</p>
          </div>
        </div>
        <PhCheck
          v-if="modelValue === m.id"
          :size="14"
          weight="bold"
          class="text-violet-400 shrink-0 ml-1"
          aria-hidden="true"
        />
      </button>
    </div>
  </div>
</template>
