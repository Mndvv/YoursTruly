<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean;
  label: string;
  description?: string;
  disabled?: boolean;
}>();
const emit = defineEmits<(e: "update:modelValue", value: boolean) => void>();
</script>

<template>
  <label
    class="flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5 transition-colors duration-150 hover:border-line-strong"
  >
    <input
      type="checkbox"
      class="peer sr-only"
      :checked="props.modelValue"
      :disabled="props.disabled"
      @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
    />
    <span
      class="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 ease-out peer-checked:border-brand peer-checked:bg-brand peer-disabled:opacity-50 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand"
      :class="props.modelValue ? 'border-brand bg-brand' : 'border-line-strong bg-surface-3'"
      aria-hidden="true"
    >
      <span
        class="absolute left-0.5 size-[18px] rounded-full bg-white shadow-sm transition-transform duration-200 ease-out"
        :class="props.modelValue ? 'translate-x-5' : 'translate-x-0'"
      />
    </span>
    <span class="min-w-0 flex-1">
      <span class="block text-xs font-semibold text-fg-strong">{{ label }}</span>
      <span v-if="description" class="mt-0.5 block text-xs leading-snug text-fg-muted">{{ description }}</span>
    </span>
    <slot />
  </label>
</template>
