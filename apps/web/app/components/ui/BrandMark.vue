<script setup lang="ts">
// BrandMark: the record in the logo lockup. Decorative, hidden from AT.
</script>

<template>
  <span class="relative inline-flex size-9 items-center justify-center" aria-hidden="true">
    <svg viewBox="0 0 40 40" class="size-9 shrink-0">
      <circle cx="20" cy="20" r="19" fill="rgb(var(--brand))" />
      <g stroke="rgb(var(--on-brand))" stroke-opacity="0.35" fill="none">
        <circle cx="20" cy="20" r="14.5" stroke-width="0.75" />
        <circle cx="20" cy="20" r="11.5" stroke-width="0.75" />
        <circle cx="20" cy="20" r="8.5" stroke-width="0.75" />
      </g>
      <circle cx="20" cy="20" r="5.5" fill="rgb(var(--accent))" />
      <circle cx="20" cy="20" r="1.4" fill="rgb(var(--brand-strong))" />
    </svg>
  </span>
</template>
