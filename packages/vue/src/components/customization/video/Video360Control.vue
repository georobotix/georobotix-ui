<script setup lang="ts">
import { SelectControl } from '@/components/customization';

withDefaults(
  defineProps<{
    invalid?: boolean;
    error?: string;
  }>(),
  {
    invalid: false,
  }
);

const model = defineModel<string>();

const options = [
  { label: 'Equirectangular', value: 'equirectangular' },
  { label: 'Single Fisheye', value: 'single_fisheye' },
  { label: 'Dual Fisheye', value: 'dual_fisheye' },
  { label: 'Cubemap 3x2', value: 'cubemap' },
];
</script>

<template>
  <SelectControl
    v-model="model"
    label="360 Video Projection"
    placeholder="Select video projection"
    :options="options"
    :invalid="invalid"
    :error="error"
  />
</template>
