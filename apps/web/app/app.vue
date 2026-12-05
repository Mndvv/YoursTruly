<script setup lang="ts">
import AppFooter from "./components/ui/AppFooter.vue";
import AppHeader from "./components/ui/AppHeader.vue";
import { useTheme } from "./composables/useTheme";

// The inline head script has already resolved the theme before paint;
// this only wires the toggle and system-preference listener.
useTheme();
</script>

<template>
  <div class="min-h-screen bg-bg text-fg flex flex-col font-sans">
    <AppHeader />
    <main id="main" class="flex-1">
      <NuxtPage />
    </main>
    <AppFooter />
  </div>
</template>
