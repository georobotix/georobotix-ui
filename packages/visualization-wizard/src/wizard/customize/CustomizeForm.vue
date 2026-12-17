<script setup lang="ts">
// One control per customize option, editing `values` in place. Used by a layer's Style tab
// and by the View step.
// - An option whose `showWhen` does not match is hidden.
// - An option that `overriddenBy` names roles for is disabled, with a note.
import {
  Button,
  LucideIcons,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@georobotix/vue";
import { isCustomizeVisible, type CustomizeRole } from "@georobotix/visualizations";
import { CustomizeInputComponents, useCustomizeInputProps } from "./customizeInputs";

const props = defineProps<{
  entries: CustomizeRole[];
  values: Record<string, unknown>;
  /** Labels of whatever replaces this value (e.g. a config role that is on). None by default. */
  overriddenBy?: (entry: CustomizeRole) => string[];
}>();

const inputProps = useCustomizeInputProps();

function overrides(entry: CustomizeRole): string[] {
  return props.overriddenBy?.(entry) ?? [];
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <template v-for="entry in entries" :key="entry.role">
      <div v-if="isCustomizeVisible(entry, entries, values)">
        <!-- A disabled fieldset disables every input inside the control. -->
        <fieldset :disabled="overrides(entry).length > 0" :class="overrides(entry).length ? 'opacity-50' : ''">
          <component
            :is="CustomizeInputComponents[entry.inputType]"
            v-bind="inputProps(entry)"
            v-model="values[entry.role]"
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

        <p v-if="overrides(entry).length" class="flex items-center gap-1.5 pt-1.5 text-xs text-muted-foreground">
          <LucideIcons.Link class="size-3.5" />
          Set by {{ overrides(entry).join(", ") }} in the Config tab
        </p>
      </div>
    </template>
  </div>
</template>
