<script setup lang="ts">
// Picks an aspect ratio (width / height, as a number) from a list of presets.
import { SelectControl } from '@/components/customization';
import type { AspectRatioOption } from './aspectRatioControl';

withDefaults(
  defineProps<{
    label?: string;
    placeholder?: string;
    /** The ratios offered. Common camera and screen ratios by default. */
    options?: AspectRatioOption[];
    invalid?: boolean;
    error?: string;
  }>(),
  {
    label: 'Aspect Ratio',
    placeholder: 'Select aspect ratio',
    options: () => [
      { label: '1:1', value: 1 },
      { label: '4:3', value: 4 / 3 },
      { label: '3:2', value: 3 / 2 },
      { label: '16:10', value: 16 / 10 },
      { label: '16:9', value: 16 / 9 },
      { label: '21:9', value: 21 / 9 },
    ],
    invalid: false,
  },
);

const model = defineModel<number>();
</script>

<template>
  <SelectControl
    v-model="model"
    :label="label"
    :placeholder="placeholder"
    :options="options"
    :invalid="invalid"
    :error="error"
  >
    <template #label-append>
      <slot name="label-append" />
    </template>
  </SelectControl>
</template>
