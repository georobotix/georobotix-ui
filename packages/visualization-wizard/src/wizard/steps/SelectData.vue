<script setup lang="ts">
// "Select System & Datasource" step, ported from MorpheusX's SelectData.vue.
// Controlstream selection is left out, as it is commented out in the original.
import { computed, ref, watch } from "vue";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  MultiSelect,
} from "@georobotix/vue";
import { useComponentValidation } from "@/composables/useComponentValidation";
import type { OSHDatastream, OSHSystem } from "@/services/osh-connection.service";
import { useDataStreamStore } from "@/stores/datastream.store";
import { useSystemStore } from "@/stores/system.store";
import { useVizWizStore } from "@/stores/vizwiz.store";
import type { WizardStepEmits } from "../types";

const props = withDefaults(
  defineProps<{
    supportsDs?: boolean;
    requireDs?: boolean;
    supportsCs?: boolean;
    requireCs?: boolean;
  }>(),
  {
    supportsDs: true,
    requireDs: true,
    supportsCs: true,
    requireCs: false,
  },
);

const emit = defineEmits<WizardStepEmits>();

// Stores
const vizwizStore = useVizWizStore();
const datastreamStore = useDataStreamStore();
const systemStore = useSystemStore();

// List of available systems
const listSystems = computed(() => systemStore.systems);

// The system picker works with system objects; the store keeps their IDs.
const selectedSystems = computed<OSHSystem[]>({
  get: () =>
    vizwizStore.systemIds
      .map((id) => systemStore.getSystemById(id))
      .filter((system): system is OSHSystem => !!system),
  set: (systems) => vizwizStore.setSystems(systems.map((system) => system.id)),
});
// The datastream picker works with datastream objects; the store keeps their IDs.
// Deselecting a datastream clears only the layer roles that were bound to it.
const selectedDatastreams = computed<OSHDatastream[]>({
  get: () => vizwizStore.selectedDatastreams,
  set: (datastreams) => vizwizStore.setDatastreams(datastreams.map((ds) => ds.id)),
});

// Filter list of datastreams to include ONLY those from selected systems
const listDatastreams = computed(() => {
  if (!vizwizStore.systemIds.length) return [];
  return datastreamStore.getDataStreamsBySystemId(vizwizStore.systemIds);
});

// Changing systems drops the selected datastreams that no longer belong to a selected system.
watch(listDatastreams, (available) => {
  const availableIds = new Set(available.map((ds) => ds.id));
  if (vizwizStore.datastreamIds.some((id) => !availableIds.has(id))) {
    vizwizStore.setDatastreams(vizwizStore.datastreamIds.filter((id) => availableIds.has(id)));
  }
});

// Validation: Must have at least 1 system, and 1 datastream IF required
const hasSystem = computed(() => vizwizStore.systemIds.length > 0);
const hasDatastream = computed(() =>
  props.requireDs ? selectedDatastreams.value.length > 0 : true,
);
const valid = computed(() => hasSystem.value && hasDatastream.value);
useComponentValidation(valid, emit);

// Errors show once a field has been opened and closed ("validate on blur").
const systemsTouched = ref(false);
const datastreamsTouched = ref(false);
const systemError = computed(() =>
  systemsTouched.value && !hasSystem.value ? "At least one system must be selected" : "",
);
const datastreamError = computed(() =>
  datastreamsTouched.value && !hasDatastream.value
    ? "At least one datastream must be selected"
    : "",
);
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Select for systems -->
    <Field :data-invalid="!!systemError || undefined">
      <FieldLabel for="vizwiz-systems">System(s)*</FieldLabel>
      <MultiSelect
        id="vizwiz-systems"
        v-model="selectedSystems"
        :items="listSystems"
        :item-key="(system) => system.id"
        :item-title="(system) => system.name"
        placeholder="Select systems"
        search-placeholder="Search systems..."
        :invalid="!!systemError"
        @blur="systemsTouched = true"
      />
      <FieldError v-if="systemError">{{ systemError }}</FieldError>
      <FieldDescription v-else>Select one or more systems</FieldDescription>
    </Field>

    <!-- Select for datastreams -->
    <Field
      v-if="props.supportsDs"
      :data-invalid="!!datastreamError || undefined"
      :data-disabled="!hasSystem || undefined"
    >
      <FieldLabel for="vizwiz-datastreams">
        Datastream(s){{ props.requireDs ? "*" : "" }}
      </FieldLabel>
      <MultiSelect
        id="vizwiz-datastreams"
        v-model="selectedDatastreams"
        :items="listDatastreams"
        :item-key="(datastream) => datastream.id"
        :item-title="(datastream) => datastream.name"
        placeholder="Select datastreams"
        search-placeholder="Search datastreams..."
        select-all
        :disabled="!hasSystem"
        :invalid="!!datastreamError"
        @blur="datastreamsTouched = true"
      />
      <FieldError v-if="datastreamError">{{ datastreamError }}</FieldError>
      <FieldDescription v-else>Select one or more datastreams</FieldDescription>
    </Field>
  </div>
</template>
