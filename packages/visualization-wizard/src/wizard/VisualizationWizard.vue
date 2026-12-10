<script setup lang="ts">
// Visualization wizard, modeled on MorpheusX's VizWizForm.vue.
// Create mode: Type -> Data -> ...; edit mode starts on Data. Steps after Data are
// placeholders until they are ported.
import { computed, markRaw, onMounted, ref, watch } from "vue";
import { randomUUID } from "osh-js/source/core/utils/Utils";
import { VisualizationRegistry } from "@/registry/VisualizationRegistry";
import { useVizWizStore } from "@/stores/vizwiz.store";
import SelectData from "./steps/SelectData.vue";
import SelectType from "./steps/SelectType.vue";
import {
  Alert,
  AlertTitle,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  LucideIcons,
  Spinner,
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@georobotix/vue";
import type { WizardMode, WizardStep } from "./types";

const props = withDefaults(
  defineProps<{
    mode?: WizardMode;
    /** Name of the visualization being edited, shown as a banner in edit mode. */
    vizName?: string;
    /** Steps to show. Defaults to Type (create mode only), Data and a placeholder. */
    steps?: WizardStep[];
    loading?: boolean;
  }>(),
  { mode: "create", loading: false },
);

const emit = defineEmits<{
  (e: "submit"): void;
}>();

const vizwizStore = useVizWizStore();

const selectTypeComponent = markRaw(SelectType);
const selectDataComponent = markRaw(SelectData);

// Descriptor of the type chosen in the Type step, if any
const selectedDescriptor = computed(() => VisualizationRegistry[vizwizStore.visualizationType]);

const defaultSteps = computed<WizardStep[]>(() => {
  const descriptor = selectedDescriptor.value;
  return [
    ...(props.mode === "create"
      ? [
          {
            id: "select-type",
            label: "Select Visualization Type",
            short: "Type",
            component: selectTypeComponent,
          },
        ]
      : []),
    {
      id: "select-data",
      label: `Select System & Datasource${descriptor ? ` - ${descriptor.label}` : ""}`,
      short: "Data",
      component: selectDataComponent,
      // Undefined values fall back to SelectData's defaults.
      props: { supportsCs: descriptor?.supportsCs, requireCs: descriptor?.requireCs },
    },
    { id: "placeholder", label: "Next steps", short: "...", component: null },
  ];
});

const completeSteps = computed(() => props.steps ?? defaultSteps.value);

// Start from a clean wizard state, as MorpheusX's useVizWiz init does.
// TODO: in edit mode, restore the visualization's saved wizard config instead.
onMounted(() => {
  vizwizStore.reset();
  if (props.mode === "create") vizwizStore.setId(`visualization-${randomUUID()}`);
});

/** 1-based, matching the stepper's model value. */
const currentStep = ref(1);
/** Validity reported by each step component, by step index. */
const componentValid = ref<boolean[]>([]);

const isLastStep = computed(() => currentStep.value === completeSteps.value.length);
const activeStep = computed(() => completeSteps.value[currentStep.value - 1]);
const canAdvance = computed(() => {
  const step = activeStep.value;
  // A step with no component has nothing to validate.
  return !step?.component || componentValid.value[currentStep.value - 1] === true;
});

// Keep the current step in range when the step list changes (e.g. switching mode).
watch(
  () => completeSteps.value.length,
  (length) => {
    if (currentStep.value > length) currentStep.value = Math.max(length, 1);
  },
);

function changeStep(direction: number) {
  const next = currentStep.value + direction;
  if (next < 1 || next > completeSteps.value.length) return;
  currentStep.value = next;
}

function next() {
  if (!canAdvance.value) return;
  if (isLastStep.value) emit("submit");
  else changeStep(1);
}
</script>

<template>
  <Card class="gap-0 overflow-hidden py-0">
    <div v-if="loading" class="flex items-center justify-center p-12">
      <Spinner class="size-8 text-primary" />
    </div>

    <template v-else>
      <CardHeader class="pt-6">
        <CardTitle class="text-center text-2xl">
          {{ mode === "create" ? "Visualization Wizard" : "Edit Visualization" }}
        </CardTitle>
      </CardHeader>

      <CardContent class="flex flex-col gap-6 px-0 pt-4">
        <Alert
          v-if="mode === 'edit' && vizName"
          class="rounded-none border-0 bg-primary text-primary-foreground"
        >
          <AlertTitle class="text-center">{{ vizName }}</AlertTitle>
        </Alert>

        <!-- STEPPER HEADER -->
        <Stepper v-model="currentStep" class="flex w-full items-start gap-2 px-6">
          <StepperItem
            v-for="(step, index) in completeSteps"
            :key="step.id"
            v-slot="{ state }"
            :step="index + 1"
            :disabled="index + 1 > currentStep"
            class="relative flex w-full flex-col items-center justify-center"
          >
            <StepperSeparator
              v-if="index < completeSteps.length - 1"
              class="absolute top-[19px] right-[calc(-50%+20px)] left-[calc(50%+20px)] block h-0.5 shrink-0 rounded-full bg-muted group-data-[state=completed]:bg-primary"
            />
            <StepperTrigger class="z-10">
              <StepperIndicator
                class="border-2 border-muted bg-background font-medium text-muted-foreground group-data-[state=active]:border-primary group-data-[state=completed]:border-primary group-data-[state=completed]:bg-primary group-data-[state=completed]:text-primary-foreground"
              >
                <LucideIcons.Check v-if="state === 'completed'" class="size-4" />
                <span v-else>{{ index + 1 }}</span>
              </StepperIndicator>
            </StepperTrigger>
            <div class="flex flex-col items-center text-center">
              <StepperTitle
                :class="[
                  'text-sm',
                  state === 'inactive' ? 'text-muted-foreground' : 'text-foreground',
                ]"
              >
                {{ step.short }}
              </StepperTitle>
              <StepperDescription v-if="step.optional">Optional</StepperDescription>
            </div>
          </StepperItem>
        </Stepper>

        <!-- STEP CONTENT -->
        <div class="max-h-[60vh] overflow-y-auto border-t px-6 pt-6">
          <template v-for="(step, index) in completeSteps" :key="step.id">
            <section v-if="index + 1 === currentStep" class="flex flex-col gap-4 pb-6">
              <h2 class="text-xl font-semibold">{{ step.label }}</h2>
              <component
                :is="step.component"
                v-if="step.component"
                v-model:valid="componentValid[index]"
                v-bind="step.props"
              />
              <div
                v-else
                class="flex min-h-40 items-center justify-center rounded-lg border-2 border-dashed text-sm text-muted-foreground"
              >
                Step content will appear here.
              </div>
            </section>
          </template>
        </div>
      </CardContent>

      <!-- NAVIGATION BUTTONS -->
      <!-- [.border-t]:pt-4 overrides CardFooter's larger top padding for bordered footers. -->
      <CardFooter
        class="sticky bottom-0 z-10 flex justify-between border-t bg-card py-4 [.border-t]:pt-4"
      >
        <Button v-if="currentStep > 1" variant="ghost" @click="changeStep(-1)">
          <LucideIcons.ChevronLeft />
          Previous
        </Button>
        <span v-else />

        <Button
          :disabled="!canAdvance"
          :class="
            isLastStep
              ? 'bg-success text-(--geo-color-on-success) hover:bg-success/90'
              : undefined
          "
          @click="next"
        >
          {{ isLastStep ? "Submit" : "Next" }}
          <LucideIcons.Check v-if="isLastStep" />
          <LucideIcons.ChevronRight v-else />
        </Button>
      </CardFooter>
    </template>
  </Card>
</template>
