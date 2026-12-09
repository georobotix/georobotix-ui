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
  <div class="flex flex-col gap-2">
    <Label :for="id">{{ label }}</Label>
    <ColorPickerPopover :id="id" v-model="model" />
  </div>
</template>
