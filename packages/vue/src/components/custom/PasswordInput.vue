<script setup lang="ts">
import {
  Button,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui';
import { ref } from 'vue';
import { LucideIcons } from '../../index';

const props = withDefaults(
  defineProps<{
    required?: boolean;
    id?: string;
    placeholder?: string;
  }>(),
  {
    required: true,
    id: 'password',
    placeholder: 'Password',
  }
);

const password = defineModel();
const showPassword = ref(false);
</script>
<template>
  <InputGroup>
    <InputGroupInput
      :id="props.id"
      v-model="password"
      :placeholder="props.placeholder"
      :required="props.required"
      :type="showPassword ? 'text' : 'password'"
    />
    <InputGroupAddon align="inline-end">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        @click="showPassword = !showPassword"
      >
        <LucideIcons.Eye v-if="showPassword" />
        <LucideIcons.EyeClosed v-else />
      </Button>
    </InputGroupAddon>
  </InputGroup>
</template>
