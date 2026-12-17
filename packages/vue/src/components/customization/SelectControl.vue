<script setup lang="ts">
import { useId } from 'vue';
import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui';

interface Props {
  label?: string;
  placeholder?: string;
  options: {
    label: string;
    value: string | number;
  }[];
  invalid?: boolean;
  error?: string;
}

withDefaults(defineProps<Props>(), {
  label: 'Value',
  placeholder: undefined,
  invalid: false,
});

const model = defineModel<string | number>();

const id = useId();
</script>

<template>
  <div class="grid gap-2 w-full">
    <div class="flex items-center gap-2">
      <Label :for="id">{{ label }}</Label>
      <slot name="label-append" />
    </div>
    <Select v-model="model" :aria-invalid="invalid">
      <SelectTrigger :id="id" class="w-full">
        <SelectValue :placeholder="placeholder ?? `Select ${label}`" />
      </SelectTrigger>

      <SelectContent>
        <SelectItem
          v-for="option in options"
          :key="option.value"
          :value="option.value"
        >
          {{ option.label }}
        </SelectItem>
      </SelectContent>
    </Select>
    <p v-if="invalid && error" class="text-sm text-destructive">
      {{ error }}
    </p>
  </div>
</template>
