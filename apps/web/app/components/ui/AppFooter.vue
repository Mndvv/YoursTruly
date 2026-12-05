<script setup lang="ts">
import BrandMark from "./BrandMark.vue";
</script>

<template>
  <footer class="mt-24 border-t border-line bg-surface/60">
    <div class="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
      <div>
        <div class="flex items-center gap-2.5">
          <BrandMark />
          <span class="font-display text-lg font-semibold tracking-[-0.02em] text-fg-strong">
            YoursTruly
          </span>
        </div>
        <p class="mt-3 max-w-xs text-sm leading-relaxed text-fg-muted">
          Word-synced lyric practice for anyone learning a language one song at a time.
        </p>
      </div>

      <nav aria-label="Footer">
        <h2 class="text-xs font-semibold uppercase tracking-[0.14em] text-fg-faint">Explore</h2>
        <ul class="mt-3 space-y-2 text-sm">
          <li><NuxtLink to="/" class="inline-flex min-h-8 items-center text-fg-muted transition-colors hover:text-fg-strong">Song catalog</NuxtLink></li>
          <li><NuxtLink to="/studio" class="inline-flex min-h-8 items-center text-fg-muted transition-colors hover:text-fg-strong">Sync studio</NuxtLink></li>
          <li>
            <a
              href="https://github.com/Mndvv/YoursTruly"
              rel="noopener"
              target="_blank"
              class="inline-flex min-h-8 items-center text-fg-muted transition-colors hover:text-fg-strong"
            >Source on GitHub</a>
          </li>
        </ul>
      </nav>

      <div>
        <h2 class="text-xs font-semibold uppercase tracking-[0.14em] text-fg-faint">How it runs</h2>
        <p class="mt-3 text-sm leading-relaxed text-fg-muted">
          Video streams from YouTube. Lyrics, timing and progress stay in your browser and our own
          database.
        </p>
      </div>
    </div>
    <div class="border-t border-line/70">
      <p class="mx-auto max-w-6xl px-4 py-5 text-xs text-fg-faint sm:px-6">
        © {{ new Date().getFullYear() }} YoursTruly · Built in the open
      </p>
    </div>
  </footer>
</template>
