<script setup lang="ts">
// Style tab of the layer editor: one control per customize role of the layer, editing the
// layer's static values. A value whose overriding config role is on is disabled, with a note.
import { toRef } from "vue";
import {
  Button,
  LucideIcons,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@georobotix/vue";
import type { LayerConfig, LayerCustomizeRole, LayerDescriptor } from "@georobotix/visualizations";
import { CustomizeInputComponents } from "./customizeInputs";

const props = defineProps<{
  layer: LayerConfig;
  descriptor: LayerDescriptor;
}>();
const layer = toRef(props, "layer");

/** Labels of the config roles that are on and override this value. */
function overriddenBy(entry: LayerCustomizeRole): string[] {
  return (entry.overrides ?? [])
    .filter((roleId) => !!layer.value.roles[roleId])
    .map((roleId) => props.descriptor.config.find((role) => role.role === roleId)?.label ?? roleId);
}
</script>

<template>
  <p v-if="!descriptor.customize.length" class="text-sm text-muted-foreground">
    This layer has no style options.
  </p>

  <div v-else class="flex flex-col gap-4">
    <div v-for="entry in descriptor.customize" :key="entry.role">
      <!-- A disabled fieldset disables every input inside the control. -->
      <fieldset
        :disabled="overriddenBy(entry).length > 0"
        :class="overriddenBy(entry).length ? 'opacity-50' : ''"
      >
        <component
          :is="CustomizeInputComponents[entry.inputType]"
          v-bind="entry.inputProps"
          v-model="layer.customize[entry.role]"
          :label="entry.label"
        >
          <!-- Description, right after the control's label, as in the Config tab -->
          <template #label-append>
            <Tooltip>
              <TooltipTrigger as-child>
                <Button variant="ghost" size="icon-xs" class="rounded-full" :aria-label="`About ${entry.label}`">
                  <LucideIcons.Info class="size-4 text-muted-foreground" />
                </Button>
              </TooltipTrigger>
              <TooltipContent class="max-w-xs">{{ entry.description }}</TooltipContent>
            </Tooltip>
          </template>
        </component>
      </fieldset>

      <p v-if="overriddenBy(entry).length" class="flex items-center gap-1.5 pt-1.5 text-xs text-muted-foreground">
        <LucideIcons.Link class="size-3.5" />
        Set by {{ overriddenBy(entry).join(", ") }} in the Config tab
      </p>
    </div>
  </div>
</template>
