<script setup lang="ts">
import {
  NumberField,
  NumberFieldInput,
  NumberFieldContent,
  NumberFieldIncrement,
  NumberFieldDecrement,
  Label,
} from '@/components/ui';
import { computed, useId } from 'vue';

const props = withDefaults(
  defineProps<{
    label?: string; // Label to display above input
    min?: number; // Minimum value for the slider
    max?: number; // Maximum value for the slider
    step?: number; // Step value for the slider
    format?: 'number' | 'decimal' | 'percent' | 'degrees'; // Optional type of format to display
    invalid?: boolean;
    error?: string;
  }>(),
  {
    label: 'Value',
    min: 0,
    max: 100,
    step: 1,
    format: 'number',
    invalid: false,
  }
);

const model = defineModel<number>({ default: 0 });

const formatOptions = computed(() => {
  if (props.format === 'decimal') {
    return {
      minimumFractionDigits: 1,
    } satisfies Intl.NumberFormatOptions;
  } else if (props.format === 'percent') {
    return {
      style: 'percent',
    } satisfies Intl.NumberFormatOptions;
  } else if (props.format === 'degrees') {
    return {
      style: 'unit',
      unit: 'degree',
      unitDisplay: 'narrow',
      maximumFractionDigits: 0,
    } satisfies Intl.NumberFormatOptions;
  } else return {};
});
const id = useId();
</script>

<template>
  <div class="grid gap-2">
    <NumberField
      :id="id"
      v-model="model"
      :min="min"
      :max="max"
      :step="step"
      :format-options="formatOptions"
      :aria-invalid="invalid"
    >
      <div class="flex items-center gap-2">
        <Label :for="id">{{ label }}</Label>
        <slot name="label-append" />
      </div>
      <NumberFieldContent>
        <NumberFieldDecrement />
        <!-- Same border, background and focus ring as the other inputs -->
        <NumberFieldInput
          class="dark:bg-input/30 shadow-xs transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <NumberFieldIncrement />
      </NumberFieldContent>
    </NumberField>
    <p v-if="invalid && error" class="text-sm text-destructive">
      {{ error }}
    </p>
  </div>
</template>
