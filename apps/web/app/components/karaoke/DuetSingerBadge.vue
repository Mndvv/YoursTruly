<script setup lang="ts">
import { PhMicrophone, PhUsers } from "@phosphor-icons/vue";
import { computed } from "vue";

interface Props {
  singer?: 1 | 2 | "both";
  isCompact?: boolean;
}
const props = withDefaults(defineProps<Props>(), { singer: "both", isCompact: false });

const config = computed(() => {
  if (props.singer === 1) {
    return { label: "Singer 1", badgeClass: "border-info-line/60 bg-info/10 text-info", icon: PhMicrophone };
  }
  if (props.singer === 2) {
    return { label: "Singer 2", badgeClass: "border-accent-line/70 bg-accent/10 text-accent-fg", icon: PhMicrophone };
  }
  return { label: "Both", badgeClass: "border-brand-line bg-brand-soft text-brand-fg", icon: PhUsers };
});
</script>

<template>
  <div
    class="inline-flex select-none items-center gap-1.5 rounded-full border font-semibold tracking-wide transition-colors"
    :class="[config.badgeClass, isCompact ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs sm:text-sm']"
  >
    <component :is="config.icon" :size="isCompact ? 11 : 14" weight="bold" aria-hidden="true" />
    <span>{{ config.label }}</span>
  </div>
</template>
