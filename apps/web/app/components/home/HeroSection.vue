<script setup lang="ts">
import { PhArrowDown, PhCheck } from "@phosphor-icons/vue";
import HeroLyricStrip from "./HeroLyricStrip.vue";
</script>

<template>
  <section class="relative overflow-hidden bg-brand-strong text-brand-on">
    <!-- Decorative record grooves: CSS only, never faint enough to fight the copy -->
    <div class="pointer-events-none absolute inset-0" aria-hidden="true">
      <div
        class="absolute -right-40 -top-40 size-[34rem] rounded-full border border-brand-on/10 md:-right-24 md:size-[42rem]"
      />
      <div class="absolute -right-24 -top-24 size-[24rem] rounded-full border border-brand-on/10 md:right-0 md:size-[30rem]" />
      <div class="absolute -right-8 -top-8 size-[14rem] rounded-full bg-brand-on/5 md:right-16 md:size-[18rem]" />
    </div>

    <div class="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
      <div class="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
        <div class="animate-rise">
          <p class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-on">
            <span class="inline-block size-1.5 rounded-full bg-accent" aria-hidden="true" />
            Yours, actually
          </p>

          <h1
            class="mt-5 font-display text-[clamp(2.6rem,7vw,4.6rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-brand-on"
          >
            Not another flashcard.<br />
            <span class="text-accent">A song.</span>
          </h1>

          <p class="mt-6 max-w-md text-base leading-relaxed text-brand-on/90 sm:text-lg">
            Play a track you already love. Words drop out of the lyric as it moves, and you put them
            back — by ear, at the tempo of the song.
          </p>

          <div class="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#catalog"
              class="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-accent-ink transition-transform duration-150 ease-out hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-on"
            >
              Find a song
              <PhArrowDown :size="16" weight="bold" />
            </a>
            <a
              href="#how"
              class="inline-flex min-h-12 items-center rounded-full border border-brand-on/30 px-6 text-sm font-semibold text-brand-on transition-colors duration-150 ease-out hover:border-brand-on/60 hover:bg-brand-on/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-on"
            >
              How it works
            </a>
          </div>

          <ul class="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-brand-on/85">
            <li v-for="item in ['No account needed', 'Works on your phone', 'Open source']" :key="item" class="flex items-center gap-1.5">
              <PhCheck :size="14" weight="bold" class="text-accent" aria-hidden="true" />
              {{ item }}
            </li>
          </ul>
        </div>

        <div class="animate-rise [animation-delay:120ms]">
          <HeroLyricStrip />
        </div>
      </div>
    </div>
  </section>
</template>
