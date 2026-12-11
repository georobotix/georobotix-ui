<script setup lang="ts">
import { ColorPickerPopover, Label } from '@/components/ui';
import { useId } from 'vue';

interface Props {
  label?: string; // Label to display above the color input
}

withDefaults(defineProps<Props>(), {
  label: 'Color',
});

const model = defineModel<string>({
  default: '#ff0000',
});
const id = useId();
</script>

<template>
  <div class="grid gap-2">
    <div class="flex items-center gap-2">
      <Label :for="id">{{ label }}</Label>
      <slot name="label-append" />
    </div>
    <ColorPickerPopover :id="id" v-model="model" />
  </div>
</template>
