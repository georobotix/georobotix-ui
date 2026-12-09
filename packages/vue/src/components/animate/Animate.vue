<script setup lang="ts">
import { motion } from 'motion-v';

const props = withDefaults(
  defineProps<{
    show?: boolean;
  }>(),
  {
    show: true,
  }
);
</script>

<template>
  <motion.div
    v-if="props.show"
    key="content"
    :initial="{ height: 0, opacity: 0 }"
    :animate="{ height: 'auto', opacity: 1 }"
    :exit="{ height: 0, opacity: 0 }"
    :transition="{ duration: 0.3, ease: 'easeInOut' }"
    style="overflow: hidden"
  >
    <slot />
  </motion.div>
</template>

<style scoped></style>
