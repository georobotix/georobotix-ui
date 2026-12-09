<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'dots' | 'grid' | 'cross';
    size?: number;
    color?: string;
  }>(),
  {
    variant: 'dots',
    size: 20,
    color: 'var(--geo-color-surface-variant)',
  }
);
</script>

<template>
  <div
    class="absolute inset-0 pointer-events-none z-0"
    :style="{
      backgroundImage:
        variant === 'dots'
          ? `radial-gradient(${color} 1px, transparent 1px)`
          : variant === 'grid'
            ? `linear-gradient(to right, ${color} 1px, transparent 1px),
               linear-gradient(to bottom, ${color} 1px, transparent 1px)`
            : `linear-gradient(to right, ${color} 1px, transparent 1px),
               linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
      backgroundSize: `${size}px ${size}px`,
    }"
  ></div>
  <div class="relative z-1">
    <slot />
  </div>
</template>
