<script setup lang="ts">
// "Configure Time" step: realtime or replay, for every datasource of the visualization.
// Replay takes an optional start and end (empty: inferred from the data) and a refresh rate.
// Design: "Option B1" on the "Time Controls – Exploration" page of the Wizard UI Design Figma file.
import { computed } from "vue";
import {
  DateTimeControl,
  Label,
  LucideIcons,
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  RadioCards,
  Slider,
  type RadioCardItem,
} from "@georobotix/vue";
import { useComponentValidation } from "@/composables/useComponentValidation";
import { useVizWizStore } from "@/stores/vizwiz.store";
import type { WizardStepEmits } from "../types";

const emit = defineEmits<WizardStepEmits>();

const vizwizStore = useVizWizStore();

// Bounds of the refresh rate, in milliseconds
const REFRESH_MIN = 50;
const REFRESH_MAX = 10000;
const REFRESH_STEP = 50;

const modeItems: RadioCardItem[] = [
  {
    id: "time-mode-realtime",
    value: "realtime",
    label: "Real-time",
    description: "Streams the newest observations as they arrive. Nothing else to configure.",
    icon: LucideIcons.Radio,
  },
  {
    id: "time-mode-replay",
    value: "replay",
    label: "Replay",
    description: "Plays back archived data over a time window at a set refresh rate.",
    icon: LucideIcons.History,
  },
];

const mode = computed({
  get: () => vizwizStore.timeMode,
  set: (val: string) => {
    vizwizStore.timeMode = val === "replay" ? "replay" : "realtime";
  },
});
const isReplay = computed(() => vizwizStore.timeMode === "replay");

const startTime = computed({
  get: () => vizwizStore.startTime,
  set: (val: string | undefined) => {
    vizwizStore.startTime = val;
  },
});
const endTime = computed({
  get: () => vizwizStore.endTime,
  set: (val: string | undefined) => {
    vizwizStore.endTime = val;
  },
});

const refreshRate = computed({
  get: () => vizwizStore.masterTimeRefreshRate,
  set: (val: number | undefined) => {
    // The number field gives undefined or NaN while it is being cleared: keep the last value.
    if (typeof val === "number" && Number.isFinite(val)) vizwizStore.masterTimeRefreshRate = val;
  },
});
// The slider works with a list of values.
const refreshSlider = computed({
  get: () => [refreshRate.value],
  set: (val: number[]) => {
    refreshRate.value = val[0];
  },
});

// Validation: in replay, the start must be before the end when both are set,
// and the refresh rate must be in range.
const rangeInvalid = computed(
  () =>
    isReplay.value &&
    !!startTime.value &&
    !!endTime.value &&
    Date.parse(startTime.value) >= Date.parse(endTime.value),
);
const refreshInvalid = computed(
  () => isReplay.value && !(refreshRate.value >= REFRESH_MIN && refreshRate.value <= REFRESH_MAX),
);
const valid = computed(() => !rangeInvalid.value && !refreshInvalid.value);
useComponentValidation(valid, emit);

const sectionLabel = "text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase";
</script>

<template>
  <div class="flex flex-col gap-4">
    <RadioCards v-model="mode" :items="modeItems" class="grid-cols-2" />

    <section v-if="isReplay" class="flex flex-col gap-4 rounded-xl border p-5">
      <!-- Time range: both ends optional -->
      <p :class="sectionLabel">Time range (optional)</p>
      <div class="grid gap-4 sm:grid-cols-2">
        <DateTimeControl
          v-model="startTime"
          label="Start time"
          placeholder="Auto · earliest available"
          :max="endTime"
        />
        <DateTimeControl
          v-model="endTime"
          label="End time"
          placeholder="Auto · latest available"
          :min="startTime"
          :invalid="rangeInvalid"
          error="The end time must be after the start time"
        />
      </div>
      <p class="text-xs text-muted-foreground">
        Leave blank to use the full range available from the selected datastreams.
      </p>

      <div class="h-px bg-border" />

      <!-- Refresh rate: slider and number field, kept in sync -->
      <p :class="sectionLabel">Refresh rate</p>
      <div class="flex items-center gap-4">
        <div class="flex flex-1 flex-col gap-1">
          <Slider
            v-model="refreshSlider"
            :min="REFRESH_MIN"
            :max="REFRESH_MAX"
            :step="REFRESH_STEP"
            aria-label="Refresh rate"
          />
          <div class="flex justify-between text-xs text-muted-foreground">
            <span>{{ REFRESH_MIN }} ms</span>
            <span>{{ REFRESH_MAX / 1000 }} s</span>
          </div>
        </div>
        <NumberField
          id="time-refresh-rate"
          v-model="refreshRate"
          :min="REFRESH_MIN"
          :max="REFRESH_MAX"
          :step="REFRESH_STEP"
          class="w-40"
        >
          <Label for="time-refresh-rate" class="sr-only">Refresh rate in milliseconds</Label>
          <NumberFieldContent>
            <NumberFieldDecrement />
            <NumberFieldInput
              :aria-invalid="refreshInvalid"
              class="dark:bg-input/30 shadow-xs transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            <NumberFieldIncrement />
          </NumberFieldContent>
        </NumberField>
        <span class="-ml-2 text-sm text-muted-foreground">ms</span>
      </div>
    </section>
  </div>
</template>
