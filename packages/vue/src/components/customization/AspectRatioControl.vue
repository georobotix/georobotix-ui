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
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '3:2', value: 3 / 2 },
  { label: '16:10', value: 16 / 10 },
  { label: '16:9', value: 16 / 9 },
  { label: '21:9', value: 21 / 9 },
];
</script>

<template>
  <SelectControl
    v-model="model"
    label="Aspect Ratio"
    placeholder="Select aspect ratio"
    :options="options"
    :invalid="invalid"
    :error="error"
  />
</template>
