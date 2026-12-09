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
    invalid?: boolean;
    error?: string;
  }>(),
  {
    invalid: false,
  }
);

const model = defineModel<number>({ default: 180 });
const id = useId();
</script>

<template>
  <div class="grid gap-1.5">
    <NumberField
      :id="id"
      v-model="model"
      :min="90"
      :max="280"
      :step="1"
      :aria-invalid="invalid"
      :format-options="{
        style: 'unit',
        unit: 'degree',
        unitDisplay: 'narrow',
        maximumFractionDigits: 0,
      }"
    >
      <Label :for="id">Field of View (FOV)</Label>
      <NumberFieldContent>
        <NumberFieldDecrement />
        <NumberFieldInput />
        <NumberFieldIncrement />
      </NumberFieldContent>
    </NumberField>
    <p v-if="invalid && error" class="text-sm text-destructive">
      {{ error }}
    </p>
  </div>
</template>
