<script setup lang="ts">
// Two numbers side by side under one label, e.g. a width and height or an X and Y offset.
// The value is always a new [first, second] array, so a change is never made in place.
import { NumberField, NumberFieldContent, NumberFieldInput, Label } from '@/components/ui';
import { useId } from 'vue';

const props = withDefaults(
  defineProps<{
    label?: string;
    /** Short names shown inside each field, e.g. ['W', 'H'] or ['X', 'Y']. */
    labels?: [string, string];
    min?: number;
    max?: number;
    step?: number;
    invalid?: boolean;
    error?: string;
  }>(),
  {
    label: 'Value',
    labels: () => ['X', 'Y'],
    min: undefined,
    max: undefined,
    step: 1,
    invalid: false,
  },
);

const model = defineModel<[number, number]>({ default: () => [0, 0] });

const id = useId();

/** A cleared field (undefined) keeps its last number, so the pair is always two numbers. */
function set(index: 0 | 1, value: number | undefined) {
  if (value === undefined || Number.isNaN(value)) return;
  const next: [number, number] = [...model.value];
  next[index] = value;
  model.value = next;
}
</script>

<template>
  <div class="grid gap-2">
    <div class="flex items-center gap-2">
      <Label :for="`${id}-0`">{{ label }}</Label>
      <slot name="label-append" />
    </div>
    <div class="grid grid-cols-2 gap-2">
      <NumberField
        v-for="index in ([0, 1] as const)"
        :id="`${id}-${index}`"
        :key="index"
        :model-value="model[index]"
        :min="min"
        :max="max"
        :step="step"
        :aria-invalid="invalid"
        @update:model-value="(value: number | undefined) => set(index, value)"
      >
        <NumberFieldContent>
          <span
            aria-hidden="true"
            class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs text-muted-foreground"
          >
            {{ props.labels[index] }}
          </span>
          <!-- Same border, background and focus ring as the other inputs -->
          <NumberFieldInput
            :aria-label="`${label} ${props.labels[index]}`"
            class="pl-8 text-left dark:bg-input/30 shadow-xs transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </NumberFieldContent>
      </NumberField>
    </div>
    <p v-if="invalid && error" class="text-sm text-destructive">
      {{ error }}
    </p>
  </div>
</template>
