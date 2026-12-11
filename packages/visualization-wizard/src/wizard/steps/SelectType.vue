<script setup lang="ts">
// "Select Visualization Type" step, ported from MorpheusX's SelectType.vue.
import { computed, ref, watch } from "vue";
import {
  Button,
  LucideIcons,
  RadioCards,
  ToggleGroup,
  ToggleGroupItem,
  type RadioCardItem,
} from "@georobotix/vue";
import { useComponentValidation } from "@/composables/useComponentValidation";
import { useVisualizationRegistry } from "@/composables/useVisualizationRegistry";
import { useVizWizStore } from "@/stores/vizwiz.store";
import type { VisualizationDescriptor, VisualizationLayer } from "@georobotix/visualizations";
import type { WizardStepEmits } from "../types";

const emit = defineEmits<WizardStepEmits>();

const vizwizStore = useVizWizStore();
const registry = useVisualizationRegistry();

// Selecting a new type clears the store (keeping the visualization id) before storing the type.
const selectedType = computed({
  get: () => vizwizStore.visualizationType,
  set: (val: string) => {
    vizwizStore.clear();
    vizwizStore.setType(val);
  },
});

// Sort visualization types by label
const visualizationTypes = computed(() =>
  [...registry.visualizations].sort((a, b) => a.label.localeCompare(b.label)),
);

// Filtering by layer: no filters selected shows every type
const selectedFilters = ref<VisualizationLayer[]>([]);
const filteredTypes = computed(() => {
  if (!selectedFilters.value.length) return visualizationTypes.value;
  return visualizationTypes.value.filter((item: VisualizationDescriptor) =>
    registry.getAllowedLayers(item).some((layer) => selectedFilters.value.includes(layer.layer)),
  );
});

// If the selected type is filtered out, clear the selection
watch(selectedFilters, () => {
  if (selectedType.value && !filteredTypes.value.some((item) => item.id === selectedType.value)) {
    vizwizStore.setType("");
  }
});

// NOTE: descriptions show as a line of text under each card's label for now.
// This may switch to a hover tooltip later, as in MorpheusX.
const cardItems = computed<RadioCardItem[]>(() =>
  filteredTypes.value.map((item) => ({
    id: `viz-type-${item.id}`,
    value: item.id,
    label: item.label,
    description: item.description,
    icon: item.icon,
  })),
);

// Validation: a type must be selected
const valid = computed(() => !!selectedType.value);
useComponentValidation(valid, emit);

const chipClass =
  "h-7 rounded-full px-3 text-xs data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground";
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-2">
      <div class="flex items-center justify-between gap-2">
        <p class="text-sm font-medium">Filter by layer</p>
        <Button
          v-if="selectedFilters.length"
          variant="ghost"
          size="sm"
          class="h-7 text-xs"
          @click="selectedFilters = []"
        >
          <LucideIcons.X />
          Clear All
        </Button>
      </div>
      <ToggleGroup
        v-model="selectedFilters"
        type="multiple"
        variant="outline"
        :spacing="2"
        class="w-full flex-wrap"
        aria-label="Filter visualization types by layer"
      >
        <ToggleGroupItem
          v-for="type in registry.layers"
          :key="type.layer"
          :value="type.layer"
          :class="chipClass"
        >
          {{ type.label }}
        </ToggleGroupItem>
      </ToggleGroup>
    </div>

    <RadioCards
      v-if="cardItems.length"
      v-model="selectedType"
      :items="cardItems"
      class="grid-cols-2 sm:grid-cols-3"
    />
    <p
      v-else
      class="rounded-lg border-2 border-dashed p-6 text-center text-sm text-muted-foreground"
    >
      No visualization types use the selected layers.
    </p>
  </div>
</template>
