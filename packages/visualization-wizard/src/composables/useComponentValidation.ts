import { watch, type Ref } from 'vue';

/**
 * Emits a wizard step's validity to the wizard (`v-model:valid`), now and whenever it changes.
 * Ported from MorpheusX.
 */
export function useComponentValidation(
  valid: Ref<boolean>,
  emit: (event: 'update:valid', value: boolean) => void
) {
  watch(valid, (v) => emit('update:valid', v), { immediate: true });
}
