<script setup lang="ts">
interface Props {
  modelValue: number;
}

defineProps<Props>();
defineEmits<(e: "update:modelValue", value: number) => void>();

const options = [
  { value: 0, label: "Sing along", note: "0% solo" },
  { value: 25, label: "25%", note: "Light" },
  { value: 50, label: "50%", note: "Balanced" },
  { value: 75, label: "75%", note: "Lead" },
  { value: 100, label: "100%", note: "Full solo" },
];
</script>

<template>
  <div>
    <p id="duet-part-label" class="text-xs font-semibold uppercase tracking-[0.14em] text-fg-faint">
      Your participation
    </p>
    <div
      class="mt-2 grid grid-cols-5 gap-1.5"
      role="radiogroup"
      aria-labelledby="duet-part-label"
    >
      <button
        v-for="opt in options"
        :key="opt.value"
        type="button"
        role="radio"
        :aria-checked="modelValue === opt.value"
        class="flex min-h-[50px] flex-col items-center justify-center rounded-xl border px-2 py-1.5 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        :class="
          modelValue === opt.value
            ? 'border-brand bg-brand-soft'
            : 'border-line bg-surface hover:border-line-strong hover:bg-surface-2'
        "
        @click="$emit('update:modelValue', opt.value)"
      >
        <span
          class="text-xs font-semibold"
          :class="modelValue === opt.value ? 'text-fg-strong' : 'text-fg'"
        >
          {{ opt.label }}
        </span>
        <span class="mt-0.5 text-[10px] text-fg-muted">{{ opt.note }}</span>
      </button>
    </div>
  </div>
</template>
