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

const model = defineModel<string>();

const id = useId();
</script>

<template>
  <div class="grid gap-1.5 w-full">
    <Label :for="id">{{ label }}</Label>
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
