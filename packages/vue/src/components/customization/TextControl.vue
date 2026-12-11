<script setup lang="ts">
import { Input, Label } from '@/components/ui';
import { useId } from 'vue';

withDefaults(
  defineProps<{
    label?: string;
    placeholder?: string;
    invalid?: boolean;
    error?: string;
  }>(),
  {
    label: 'Text',
    placeholder: 'Enter text',
    invalid: false,
  }
);

const model = defineModel<string>({ default: '' });
const id = useId();
</script>

<template>
  <div class="grid gap-2">
    <div class="flex items-center gap-2">
      <Label :for="id">{{ label }}</Label>
      <slot name="label-append" />
    </div>
    <Input
      :id="id"
      v-model="model"
      :placeholder="placeholder"
      :aria-invalid="invalid"
    />
    <p v-if="invalid && error" class="text-sm text-destructive">
      {{ error }}
    </p>
  </div>
</template>
