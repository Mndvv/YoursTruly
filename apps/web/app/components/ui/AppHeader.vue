<script setup lang="ts">
// AppHeader: sticky shell nav — brand lockup, Catalog/Studio, theme switch.
import { PhWaveform } from "@phosphor-icons/vue";
import BrandMark from "./BrandMark.vue";
import ThemeToggle from "./ThemeToggle.vue";

const route = useRoute();

const links = [
  { label: "Catalog", to: "/", icon: undefined },
  { label: "Studio", to: "/studio", icon: PhWaveform },
];

const isActive = (to: string) => (to === "/" ? route.path === "/" : route.path.startsWith(to));
</script>

<template>
  <header
    class="border-b border-line bg-bg/85 backdrop-blur-md supports-[backdrop-filter]:bg-bg/70 sm:sticky sm:top-0 sm:z-40"
  >
    <a href="#main" class="skip-link">Skip to content</a>
    <div class="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
      <NuxtLink
        to="/"
        class="group flex min-h-11 items-center gap-2.5 rounded-full pr-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        aria-label="YoursTruly home"
      >
        <BrandMark class="transition-transform duration-300 ease-out group-hover:rotate-45" />
        <span class="hidden flex-col leading-none sm:flex">
          <span class="font-display text-[19px] font-semibold tracking-[-0.02em] text-fg-strong">
            YoursTruly
          </span>
          <span class="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-fg-faint">
            LingoClip
          </span>
        </span>
      </NuxtLink>

      <nav
        class="ml-auto flex items-center gap-1 rounded-full border border-line bg-surface p-1"
        aria-label="Main"
      >
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          :aria-current="isActive(link.to) ? 'page' : undefined"
          class="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors duration-150 ease-out sm:px-4"
          :class="
            isActive(link.to)
              ? 'bg-brand-soft text-brand-fg'
              : 'text-fg-muted hover:bg-surface-2 hover:text-fg-strong'
          "
        >
          <component
            :is="link.icon"
            v-if="link.icon"
            :size="15"
            weight="bold"
            aria-hidden="true"
            class="hidden sm:block"
          />
          {{ link.label }}
        </NuxtLink>
      </nav>

      <ThemeToggle />
    </div>
  </header>
</template>
