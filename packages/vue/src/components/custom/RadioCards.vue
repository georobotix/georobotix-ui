<script setup lang="ts">
import { computed } from 'vue';
import { RadioGroup, RadioGroupItem } from '@/components/ui';

export interface RadioCardItem {
  id: string;
  value: string;
  label?: string;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    items: RadioCardItem[];
    modelValue: string;
    size?: 'small' | 'large';
  }>(),
  {
    size: 'large',
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const selectedItem = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', value),
});
</script>

<template>
  <RadioGroup :v-model="selectedItem" class="grid gap-3">
    <label
      v-for="item in items"
      :key="item.id"
      :for="item.id"
      class="relative flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors"
      :class="[
        selectedItem === item.value
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-primary/50',
        item.disabled && 'cursor-not-allowed opacity-50',
        size === 'small' ? 'p-3' : 'p-4',
      ]"
    >
      <RadioGroupItem
        :id="item.id"
        :value="item.value"
        :disabled="item.disabled"
        class="mt-1"
        as-child
      >
        <slot name="item" :item="item" :selected="selectedItem === item.value">
          {{ item.label }}
        </slot>
      </RadioGroupItem>
    </label>
  </RadioGroup>
</template>
