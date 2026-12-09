<script setup lang="ts">
import {
  NumberField,
  NumberFieldInput,
  NumberFieldContent,
  NumberFieldIncrement,
  NumberFieldDecrement,
  Label,
} from '@/components/ui';
import { useId } from 'vue';

const props = withDefaults(
  defineProps<{
    invalid?: boolean;
    error?: string;
  }>(),
  {
    invalid: false,
  }
);

const model = defineModel<number>({ default: 60 });
const id = useId();
</script>

<template>
  <div class="grid gap-1.5">
    <NumberField
      :id="id"
      v-model="model"
      :min="1"
      :max="179"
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
