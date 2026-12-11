// Flow controller for the visualization wizard: loading, steps and navigation.
// Ported from MorpheusX's useVizWiz (vizwiz/composables/useVizWiz.ts). Call it once, from
// VisualizationWizard.vue: its state is per call. Step components use the stores directly.
import { computed, markRaw, ref, watch } from 'vue';
import { randomUUID } from 'osh-js/source/core/utils/Utils';
import { VisualizationRegistry } from '@/registry/VisualizationRegistry';
import { useVizWizStore } from '@/stores/vizwiz.store';
import { loadNodes, type LoadNodesResult } from '@/services/node.service';
import type { IOSHNode } from '@/services/osh-connection.service';
import ConfigureLayers from '@/wizard/steps/ConfigureLayers.vue';
import SelectData from '@/wizard/steps/SelectData.vue';
import SelectType from '@/wizard/steps/SelectType.vue';
import type { WizardMode, WizardStep } from '@/wizard/types';

export interface UseVisualizationWizardOptions {
  mode: () => WizardMode;
  /** Nodes to load systems and datastreams from. */
  nodes: () => IOSHNode[];
  /** Steps to show instead of the default ones. */
  steps?: () => WizardStep[] | undefined;
}

const selectTypeComponent = markRaw(SelectType);
const selectDataComponent = markRaw(SelectData);
const configureLayersComponent = markRaw(ConfigureLayers);

export function useVisualizationWizard(options: UseVisualizationWizardOptions) {
  const vizwizStore = useVizWizStore();

  /* LOADING */
  const isLoading = ref(true);
  /** Nodes that could not be loaded in the last init. */
  const failedNodes = ref<LoadNodesResult['failed']>([]);

  /** Starts from a clean wizard state and loads the nodes' systems and datastreams. */
  async function init() {
    isLoading.value = true;
    vizwizStore.reset();
    // TODO: in edit mode, restore the visualization's saved wizard config instead.
    if (options.mode() === 'create') vizwizStore.setId(`visualization-${randomUUID()}`);

    try {
      const { failed } = await loadNodes(options.nodes());
      failedNodes.value = failed;
    } catch (e) {
      console.error('[VisualizationWizard] Failed to load nodes', e);
      failedNodes.value = options.nodes().map((node) => ({ node, reason: 'Failed to load node' }));
    } finally {
      isLoading.value = false;
    }
  }

  /* STEP BUILDING */
  // Descriptor of the type chosen in the Type step, if any
  const selectedDescriptor = computed(() => VisualizationRegistry[vizwizStore.visualizationType]);

  const defaultSteps = computed<WizardStep[]>(() => {
    const descriptor = selectedDescriptor.value;
    return [
      ...(options.mode() === 'create'
        ? [
            {
              id: 'select-type',
              label: 'Select Visualization Type',
              short: 'Type',
              component: selectTypeComponent,
            },
          ]
        : []),
      {
        id: 'select-data',
        label: `Select System & Datasource${descriptor ? ` - ${descriptor.label}` : ''}`,
        short: 'Data',
        component: selectDataComponent,
        // Undefined values fall back to SelectData's defaults.
        props: { supportsCs: descriptor?.supportsCs, requireCs: descriptor?.requireCs },
      },
      { id: 'configure-layers', label: 'Configure Layers', short: 'Layers', component: configureLayersComponent },
      // TODO: replace the null component once the View step is built.
      { id: 'configure-view', label: 'Configure View', short: 'View', component: null },
    ];
  });

  const completeSteps = computed(() => options.steps?.() ?? defaultSteps.value);

  /* NAVIGATION */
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

  /** Goes to the next step. Returns true when the last step was confirmed and the wizard should submit. */
  function next(): boolean {
    if (!canAdvance.value) return false;
    if (isLastStep.value) return true;
    changeStep(1);
    return false;
  }

  return {
    isLoading,
    failedNodes,
    init,
    selectedDescriptor,
    completeSteps,
    currentStep,
    componentValid,
    activeStep,
    isLastStep,
    canAdvance,
    changeStep,
    next,
  };
}
