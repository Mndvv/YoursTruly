<script setup lang="ts">
import { PhSpinnerGap } from "@phosphor-icons/vue";

interface Props {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  loading?: boolean;
  type?: "button" | "submit" | "reset";
  block?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  variant: "primary",
  size: "md",
  disabled: false,
  loading: false,
  type: "button",
  block: false,
});

defineEmits<(e: "click", event: MouseEvent) => void>();

const isInert = () => props.disabled || props.loading;
</script>

<template>
  <button
    :type="type"
    :disabled="isInert()"
    :aria-busy="loading || undefined"
    class="relative inline-flex select-none items-center justify-center gap-1.5 rounded-full font-semibold transition-[background-color,border-color,color,transform,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:pointer-events-none disabled:border-line disabled:bg-surface-2 disabled:text-fg-muted disabled:shadow-none disabled:opacity-100 active:scale-[0.98]"
    :class="[
      variant === 'primary' && 'bg-brand-strong text-brand-on shadow-sm hover:bg-brand hover:shadow-lift',
      variant === 'secondary' && 'border border-line bg-surface-2 text-fg hover:border-line-strong hover:bg-surface-3',
      variant === 'danger' && 'bg-danger text-white hover:brightness-110',
      variant === 'ghost' && 'text-fg-muted hover:bg-surface-2 hover:text-fg-strong',
      size === 'sm' && 'min-h-10 px-3.5 text-xs',
      size === 'md' && 'min-h-11 px-5 text-sm',
      size === 'lg' && 'min-h-12 px-6 text-base',
      block && 'w-full',
    ]"
    @click="$emit('click', $event)"
  >
    <PhSpinnerGap v-if="loading" :size="16" weight="bold" class="animate-spin" aria-hidden="true" />
    <slot />
  </button>
</template>
