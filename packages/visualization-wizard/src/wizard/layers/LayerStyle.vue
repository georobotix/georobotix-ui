<script setup lang="ts">
// Style tab of the layer editor: the layer's static values. A value whose overriding config
// role is on is disabled, with a note.
import { toRef } from "vue";
import type { CustomizeRole, LayerConfig, LayerCustomizeRole, LayerDescriptor } from "@georobotix/visualizations";
import CustomizeForm from "../customize/CustomizeForm.vue";

const props = defineProps<{
  layer: LayerConfig;
  descriptor: LayerDescriptor;
}>();
const layer = toRef(props, "layer");

/** Labels of the config roles that are on and override this value. */
function overriddenBy(entry: CustomizeRole): string[] {
  return ((entry as LayerCustomizeRole).overrides ?? [])
    .filter((roleId) => !!layer.value.roles[roleId])
    .map((roleId) => props.descriptor.config.find((role) => role.role === roleId)?.label ?? roleId);
}
</script>

<template>
  <p v-if="!descriptor.customize.length" class="text-sm text-muted-foreground">
    This layer has no style options.
  </p>
  <CustomizeForm v-else :entries="descriptor.customize" :values="layer.customize" :overridden-by="overriddenBy" />
</template>
