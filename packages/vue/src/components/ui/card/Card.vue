<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';

const cardVariants = cva('flex flex-col gap-6 rounded-xl py-6', {
  variants: {
    variant: {
      default: 'bg-card text-card-foreground border',
      bare: 'bg-transparent text-card-foreground border-0',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

const props = defineProps<{
  class?: HTMLAttributes['class'];
  variant?: VariantProps<typeof cardVariants>['variant'];
}>();
</script>

<template>
  <div data-slot="card" :class="cn(cardVariants({ variant }), props.class)">
    <slot />
  </div>
</template>
