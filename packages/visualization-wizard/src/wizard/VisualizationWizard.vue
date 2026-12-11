<script setup lang="ts">
import { onMounted, ref } from "vue";
import {
  Alert,
  AlertDescription,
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
import {
  createVisualizationRegistry,
  oshCatalog,
  type VisualizationConfig,
  type VisualizationRegistry,
} from "@georobotix/visualizations";
import { useVisualizationWizard } from "@/composables/useVisualizationWizard";
import type { IOSHNode } from "@/services/osh-connection.service";
import type { WizardMode } from "./types";

const props = withDefaults(
  defineProps<{
    nodes: IOSHNode[];  // Nodes to load systems and datastreams from
    mode?: WizardMode;  // Create or Edit mode
    loading?: boolean;
    // Layers, views and visualizations to offer. Defaults to the public catalog. Read once on setup.
    registry?: VisualizationRegistry;
  }>(),
  { mode: "create", loading: false, registry: () => createVisualizationRegistry(oshCatalog) },
);

const emit = defineEmits<{
  /** The built visualization. */
  (e: "submit", visualization: VisualizationConfig): void;
}>();

const {
  isLoading,
  failedNodes,
  init,
  completeSteps,
  currentStep,
  componentValid,
  isLastStep,
  canAdvance,
  changeStep,
  next: goNext,
  build,
} = useVisualizationWizard({
  mode: () => props.mode,
  nodes: () => props.nodes,
  registry: props.registry,
});

onMounted(init);

const submitError = ref("");

function next() {
  if (!goNext()) return;
  try {
    submitError.value = "";
    emit("submit", build());
  } catch (e) {
    console.error("[VisualizationWizard] Failed to build the visualization", e);
    submitError.value = e instanceof Error ? e.message : "Failed to build the visualization";
  }
}
</script>

<template>
  <Card class="gap-0 overflow-hidden py-0">
    <div v-if="loading || isLoading" class="flex items-center justify-center p-12">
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
          v-if="mode === 'edit'"
          class="rounded-none border-0 bg-primary text-primary-foreground"
        >
          <AlertTitle class="text-center"> Insert viz name </AlertTitle>
        </Alert>

        <Alert v-if="failedNodes.length" variant="destructive" class="mx-6 w-auto">
          <LucideIcons.CircleAlert />
          <AlertTitle>
            Couldn't load {{ failedNodes.length === 1 ? "a node" : `${failedNodes.length} nodes` }}
          </AlertTitle>
          <AlertDescription>
            <p v-for="{ node, reason } in failedNodes" :key="node.uuid">
              {{ node.name || node.host }}: {{ reason }}
            </p>
          </AlertDescription>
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

        <p v-if="submitError" class="mx-4 flex-1 text-right text-sm text-destructive">{{ submitError }}</p>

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
