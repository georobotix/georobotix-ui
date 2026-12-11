<script setup lang="ts">
import { Checkbox, Label } from '@/components/ui';
import { useId } from 'vue';

withDefaults(
  defineProps<{
    label?: string;
  }>(),
  {
    label: 'Checkbox',
  }
);

const model = defineModel<boolean>({ default: false });
const id = useId();
</script>

<template>
  <div class="flex h-10 items-center gap-3">
    <Checkbox :id="id" v-model="model" class="size-5" />
    <Label :for="id" class="text-base font-normal text-muted-foreground">{{ label }}</Label>
    <slot name="label-append" />
  </div>
</template>
