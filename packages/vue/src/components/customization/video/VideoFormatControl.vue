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
  { label: 'MJPEG', value: 'MJPEG' },
  { label: 'H.264', value: 'H264' },
];
</script>

<template>
  <SelectControl
    v-model="model"
    label="Video Format"
    placeholder="Select video format"
    :options="options"
    :invalid="invalid"
    :error="error"
  />
</template>
