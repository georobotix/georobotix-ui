<script setup lang="ts">
import { Slider, Label } from '@/components/ui';
import { computed, useId } from 'vue';

const props = withDefaults(
  defineProps<{
    label?: string; // Label to display above input
    min?: number; // Minimum value for the slider
    max?: number; // Maximum value for the slider
    step?: number; // Step value for the slider
    units?: string; // Units to display next to the value
    formatter?: (value: number) => string; // Optional formatter function for displaying the value
  }>(),
  {
    label: 'Value',
    min: 0,
    max: 100,
    step: 1,
    units: '',
  }
);

const model = defineModel<number>({ default: 0 });

const sliderModel = computed({
  get: () => [model.value],
  set: (value: number[]) => {
    model.value = value[0] ?? props.min;
  },
});
const id = useId();
</script>

<template>
  <div class="grid gap-2">
    <div class="flex items-center gap-2">
      <Label :for="id">{{ label }}</Label>
      <slot name="label-append" />
    </div>
    <div class="flex h-9 items-center gap-3">
      <Slider
        :id="id"
        v-model="sliderModel"
        :max="max"
        :min="min"
        :step="step"
      />
      <span class="min-w-12 text-right text-sm text-muted-foreground tabular-nums">
        {{ formatter ? formatter(model) : `${model}${units ? ` ${units}` : ''}` }}
      </span>
    </div>
  </div>
</template>
