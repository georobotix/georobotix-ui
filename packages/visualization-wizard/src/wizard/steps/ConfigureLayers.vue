<script setup lang="ts">
// "Configure Layers" step: a layer list on the left (in draw order) and the selected
// layer's editor on the right. Built from Figma "Option C – Layer list + detail editor".
// UI only for now: layers live in this component and are lost when the step unmounts.
// TODO: keep layers in the vizwiz store once the layer config model is decided.
import { computed, ref } from "vue";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  LucideIcons,
  TooltipProvider,
} from "@georobotix/vue";
import { useComponentValidation } from "@/composables/useComponentValidation";
import type { LayerDescriptor } from "@georobotix/visualizations";
import { useVisualizationRegistry } from "@/composables/useVisualizationRegistry";
import { useVizWizStore } from "@/stores/vizwiz.store";
import LayerDetail from "../layers/LayerDetail.vue";
import {
  createLayerCustomize,
  createLayerRoles,
  isLayerComplete,
  type WizardLayer,
} from "../layers/layerState";
import type { WizardStepEmits } from "../types";

const emit = defineEmits<WizardStepEmits>();

const vizwizStore = useVizWizStore();
const registry = useVisualizationRegistry();

// Layer types offered in the Add Layer menu: the layers the selected visualization allows,
// or every registered layer when none is selected (e.g. edit mode before loading).
const layerTypeOptions = computed<LayerDescriptor[]>(() => {
  const descriptor = registry.getVisualization(vizwizStore.visualizationType);
  return descriptor ? registry.getAllowedLayers(descriptor) : registry.layers;
});

// A layer is complete once its type is registered and its roles are filled in.
const isComplete = (layer: WizardLayer) => {
  const descriptor = registry.getLayer(layer.layer);
  return !!descriptor && isLayerComplete(layer, descriptor);
};

const layers = ref<WizardLayer[]>([]);
const selectedId = ref<string>();
const selectedIndex = computed(() => layers.value.findIndex((l) => l.id === selectedId.value));

let nextId = 0;
const newId = () => `layer-${Date.now()}-${nextId++}`;

// "Point Marker", then "Point Marker 2", ...
function uniqueName(base: string) {
  const names = new Set(layers.value.map((l) => l.name));
  if (!names.has(base)) return base;
  let n = 2;
  while (names.has(`${base} ${n}`)) n++;
  return `${base} ${n}`;
}

function addLayer(option: LayerDescriptor) {
  const layer: WizardLayer = {
    id: newId(),
    name: uniqueName(option.label),
    layer: option.layer,
    roles: createLayerRoles(option),
    customize: createLayerCustomize(option),
  };
  layers.value.push(layer);
  selectedId.value = layer.id;
}

// TODO: placeholder. Adds one layer of each offered type not already added, until
// suggestions are based on the selected datastreams.
function suggestLayers() {
  const added = new Set(layers.value.map((l) => l.layer));
  const missing = layerTypeOptions.value.filter((option) => !added.has(option.layer));
  (missing.length ? missing : layerTypeOptions.value.slice(0, 1)).forEach(addLayer);
}

function duplicateLayer() {
  const source = layers.value[selectedIndex.value];
  if (!source) return;
  const copy: WizardLayer = {
    // Plain copy: structuredClone can't clone reactive proxies.
    ...(JSON.parse(JSON.stringify(source)) as WizardLayer),
    id: newId(),
    name: uniqueName(`${source.name} (copy)`),
  };
  layers.value.splice(selectedIndex.value + 1, 0, copy);
  selectedId.value = copy.id;
}

function deleteLayer() {
  const index = selectedIndex.value;
  if (index < 0) return;
  layers.value.splice(index, 1);
  selectedId.value = (layers.value[index] ?? layers.value[index - 1])?.id;
}

// Draw order: rows can be dragged by their handle to reorder.
const dragIndex = ref<number | null>(null);
const dropIndex = ref<number | null>(null);
function onDrop(index: number) {
  const from = dragIndex.value;
  if (from !== null && from !== index) {
    const [moved] = layers.value.splice(from, 1);
    layers.value.splice(index, 0, moved!);
  }
  dragIndex.value = dropIndex.value = null;
}

// Validation: at least one layer, and every layer has its required data picked.
const isValid = computed(() => layers.value.length > 0 && layers.value.every(isComplete));
useComponentValidation(isValid, emit);

const tonalButton =
  "h-10 w-full bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary dark:hover:bg-primary/20";
</script>

<template>
  <TooltipProvider>
    <div class="flex min-h-80 items-stretch">
      <!-- LAYER LIST -->
      <div class="flex w-60 shrink-0 flex-col gap-1 pr-4">
        <p class="text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
          Layers · draw order
        </p>

        <p v-if="!layers.length" class="pt-2 pb-1 pl-1 text-xs text-muted-foreground/60">
          No layers added
        </p>
        <ul v-else class="flex flex-col gap-1">
          <li
            v-for="(layer, index) in layers"
            :key="layer.id"
            :class="[
              'rounded-[10px]',
              dropIndex === index && dragIndex !== index ? 'ring-2 ring-primary/40' : '',
            ]"
            @dragover.prevent="dropIndex = index"
            @drop.prevent="onDrop(index)"
          >
            <button
              type="button"
              draggable="true"
              :aria-current="layer.id === selectedId ? 'true' : undefined"
              :class="[
                'flex w-full items-center gap-2 rounded-[10px] py-2 pr-3 pl-1 text-left transition-colors',
                layer.id === selectedId ? 'bg-primary/10' : 'hover:bg-muted',
                dragIndex === index ? 'opacity-50' : '',
              ]"
              @click="selectedId = layer.id"
              @dragstart="dragIndex = index"
              @dragend="dragIndex = dropIndex = null"
            >
              <LucideIcons.GripVertical class="size-5 shrink-0 cursor-grab text-muted-foreground/60" />
              <component
                :is="registry.getLayer(layer.layer)?.icon"
                :class="['size-5 shrink-0', layer.id === selectedId ? 'text-primary' : 'text-foreground']"
              />
              <span class="flex min-w-0 flex-1 flex-col">
                <span class="truncate text-sm">{{ layer.name }}</span>
                <span class="truncate text-xs text-muted-foreground">
                  {{ registry.getLayer(layer.layer)?.label }}
                </span>
              </span>
              <LucideIcons.CircleAlert
                v-if="!isComplete(layer)"
                class="size-5 shrink-0 text-destructive"
                aria-label="Needs data"
              />
            </button>
          </li>
        </ul>

        <div class="flex flex-col gap-2 pt-3">
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button variant="ghost" :class="tonalButton">
                <LucideIcons.Plus class="size-4.5" />
                Add Layer
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" class="w-[340px] rounded-lg p-2">
              <DropdownMenuLabel class="px-4 pt-2 pb-1 text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                Layer type
              </DropdownMenuLabel>
              <DropdownMenuItem
                v-for="option in layerTypeOptions"
                :key="option.layer"
                class="gap-4 rounded-[10px] px-4 py-2.5"
                @select="addLayer(option)"
              >
                <component :is="option.icon" class="size-6" />
                <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span class="text-sm">{{ option.label }}</span>
                  <span class="text-xs text-muted-foreground">{{ option.description }}</span>
                </span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" class="h-10 w-full" @click="suggestLayers">Suggest Layers</Button>
        </div>
      </div>

      <div class="w-px shrink-0 self-stretch bg-border" />

      <!-- LAYER DETAIL -->
      <LayerDetail
        v-if="selectedIndex >= 0"
        :key="selectedId"
        v-model:layer="layers[selectedIndex]!"
        @duplicate="duplicateLayer"
        @delete="deleteLayer"
      />

      <!-- EMPTY STATE -->
      <div v-else class="flex min-w-0 flex-1 flex-col items-center justify-center gap-2 py-18 pl-6 text-center">
        <LucideIcons.Layers class="size-12 text-muted-foreground opacity-60" />
        <div class="h-1" />
        <p class="text-[22px] leading-7">No layers yet</p>
        <p class="max-w-[400px] text-sm text-muted-foreground">
          A layer draws your selected data on the map in a specific way. Add one layer for each
          thing you want to see — for example, a Point Marker for position and a Line of Bearing
          for heading.
        </p>
        <p class="flex flex-wrap items-center justify-center gap-1.5 pt-3 text-xs text-muted-foreground">
          Use <span class="font-medium text-primary">Add Layer</span> or
          <span class="font-medium text-foreground">Suggest Layers</span> to get started.
        </p>
      </div>
    </div>
  </TooltipProvider>
</template>
