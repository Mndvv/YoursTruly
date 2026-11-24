<script setup lang="ts">
import { PhMicrophone, PhUsers } from "@phosphor-icons/vue";
import { computed } from "vue";

interface Props {
  singer?: 1 | 2 | "both";
  isCompact?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  singer: "both",
  isCompact: false,
});

const config = computed(() => {
  if (props.singer === 1) {
    return {
      label: "Singer 1",
      badgeClass: "bg-cyan-950/80 text-cyan-300 border-cyan-500/40 shadow-cyan-950/50",
      icon: PhMicrophone,
    };
  }
  if (props.singer === 2) {
    return {
      label: "Singer 2",
      badgeClass: "bg-violet-950/80 text-violet-300 border-violet-500/40 shadow-violet-950/50",
      icon: PhMicrophone,
    };
  }
  return {
    label: "All / Together",
    badgeClass: "bg-amber-950/80 text-amber-300 border-amber-500/40 shadow-amber-950/50",
    icon: PhUsers,
  };
});
</script>

<template>
  <div
    class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-semibold tracking-wide transition-all select-none shadow-sm"
    :class="[
      config.badgeClass,
      isCompact ? 'text-[10px]' : 'text-xs sm:text-sm py-1 px-3',
    ]"
  >
    <component :is="config.icon" :size="isCompact ? 11 : 14" weight="bold" aria-hidden="true" />
    <span>{{ config.label }}</span>
  </div>
</template>
