<script setup lang="ts">
import { PhMoon, PhSun } from "@phosphor-icons/vue";
import { useTheme } from "../../composables/useTheme";

const { isDark, toggle } = useTheme();
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="isDark"
    aria-label="Dark mode"
    class="group relative inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface-2 text-fg-muted transition-colors duration-150 ease-out hover:border-line-strong hover:text-fg-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:scale-95"
    @click="toggle"
  >
    <PhMoon
      :size="19"
      weight="fill"
      class="transition-all duration-200 ease-out"
      :class="isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'"
    />
    <PhSun
      :size="20"
      weight="fill"
      class="absolute transition-all duration-200 ease-out"
      :class="isDark ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'"
    />
  </button>
</template>
