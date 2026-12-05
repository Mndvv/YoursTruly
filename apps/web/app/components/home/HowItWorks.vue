<script setup lang="ts">
const steps = [
  {
    n: "01",
    title: "Pick a track",
    body: "Any song in the catalog already has word-level timing. No setup, no upload, no account.",
  },
  {
    n: "02",
    title: "Fill the gaps",
    body: "Words vanish as the line arrives. Type or choose what you heard before the bar runs out.",
  },
  {
    n: "03",
    title: "Keep what you missed",
    body: "Missed words come back in the next round. Misses fade as the timing clicks into place.",
  },
];
</script>

<template>
  <section id="how" class="scroll-mt-20 border-b border-line">
    <div class="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-24">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-brand-fg">How it works</p>
        <h2 class="mt-4 font-display text-[clamp(2rem,4.4vw,3rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-fg-strong">
          Three rounds in, the chorus is yours.
        </h2>
        <p class="mt-4 max-w-sm text-sm leading-relaxed text-fg-muted">
          Every line is timed to the word. You hear it, see it, then have to produce it — the same
          loop a chorus has always used to get stuck in your head.
        </p>
      </div>

      <ol class="divide-y divide-line border-y border-line">
        <li
          v-for="step in steps"
          :key="step.n"
          class="group flex items-start gap-5 py-6 transition-colors duration-150 sm:gap-8"
        >
          <span
            class="font-display text-3xl font-semibold leading-none tracking-[-0.04em] text-brand-fg/70 transition-colors duration-200 group-hover:text-brand-fg tnum sm:text-4xl"
          >
            {{ step.n }}
          </span>
          <div>
            <h3 class="font-display text-xl font-semibold tracking-[-0.02em] text-fg-strong sm:text-2xl">
              {{ step.title }}
            </h3>
            <p class="mt-1.5 max-w-md text-sm leading-relaxed text-fg-muted">{{ step.body }}</p>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>
