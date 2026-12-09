<script setup lang="ts"></script>
<template>
  <header
    class="w-full p-2 bg-card grid grid-cols-3 justify-center align-center"
  >
    <div class="justify-self-start align-self-center">
      <slot name="left"></slot>
    </div>
    <div class="justify-self-center align-self-center">
      <slot name="center"></slot>
    </div>
    <div class="justify-self-end align-self-center">
      <slot name="right"></slot>
    </div>
  </header>
</template>
