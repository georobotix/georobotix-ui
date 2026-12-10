<script setup lang="ts">
// Single-choice group of selectable cards. Each card is a radio item, so arrow keys move
// between cards. Lay the cards out with a class on the component, e.g. class="grid-cols-3".
import type { Component } from 'vue';
import { computed } from 'vue';
import { RadioGroupItem } from 'reka-ui';
import { RadioGroup } from '@/components/ui';

export interface RadioCardItem {
  id: string;
  value: string;
  label?: string;
  /** Secondary text shown under the label. */
  description?: string;
  /** Icon component shown above the label, e.g. a Lucide icon. */
  icon?: Component;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    items: RadioCardItem[];
    /** Value of the selected item; an empty string means nothing is selected. */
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
  <RadioGroup v-model="selectedItem" class="grid gap-3">
    <RadioGroupItem
      v-for="item in items"
      :id="item.id"
      :key="item.id"
      :value="item.value"
      :disabled="item.disabled"
      data-slot="radio-card"
      class="group relative flex cursor-pointer flex-col items-start gap-1 rounded-xl border border-border text-left outline-none transition-colors hover:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=checked]:border-primary data-[state=checked]:bg-primary/5 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:hover:border-border"
      :class="size === 'small' ? 'p-3' : 'p-4'"
    >
      <slot name="item" :item="item" :selected="selectedItem === item.value">
        <component
          :is="item.icon"
          v-if="item.icon"
          class="mb-1 text-muted-foreground transition-colors group-data-[state=checked]:text-primary"
          :class="size === 'small' ? 'size-5' : 'size-7'"
        />
        <span class="font-medium">{{ item.label }}</span>
        <span v-if="item.description" class="text-sm text-muted-foreground">
          {{ item.description }}
        </span>
      </slot>
    </RadioGroupItem>
  </RadioGroup>
</template>
