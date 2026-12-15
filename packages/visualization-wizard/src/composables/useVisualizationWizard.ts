import { computed, markRaw, ref, watch } from 'vue';
import { randomUUID } from 'osh-js/source/core/utils/Utils';
import {
  buildVisualization,
  restoreVisualization,
  type BuildContext,
  type VisualizationConfig,
  type VisualizationRegistry,
} from '@georobotix/visualizations';
import { useDataStreamStore } from '@/stores/datastream.store';
import { provideVisualizationRegistry } from '@/composables/useVisualizationRegistry';
import { useVizWizStore } from '@/stores/vizwiz.store';
import { loadNodes, type LoadNodesResult } from '@/services/node.service';
import type { IOSHNode } from '@/services/osh-connection.service';
import ConfigureLayers from '@/wizard/steps/ConfigureLayers.vue';
import ConfigureTime from '@/wizard/steps/ConfigureTime.vue';
import ConfigureView from '@/wizard/steps/ConfigureView.vue';
import SelectData from '@/wizard/steps/SelectData.vue';
import SelectType from '@/wizard/steps/SelectType.vue';
import type { WizardMode, WizardStep } from '@/wizard/types';

export interface UseVisualizationWizardOptions {
  mode: () => WizardMode;
  nodes: () => IOSHNode[];  // Nodes to load systems and datastreams from
  registry: VisualizationRegistry;  // Layers, views and visualizations to offer. Not reactive.
  visualization: () => VisualizationConfig | undefined;  // In edit mode: the visualization to edit
}

const selectTypeComponent = markRaw(SelectType);
const selectDataComponent = markRaw(SelectData);
const configureTimeComponent = markRaw(ConfigureTime);
const configureLayersComponent = markRaw(ConfigureLayers);
const configureViewComponent = markRaw(ConfigureView);

export function useVisualizationWizard(options: UseVisualizationWizardOptions) {
  const vizwizStore = useVizWizStore();
  provideVisualizationRegistry(options.registry);

  /* LOADING */
  const isLoading = ref(true);
  const failedNodes = ref<LoadNodesResult['failed']>([]); // Nodes that failed to load in last init
  const restoreError = ref(''); // Why the visualization to edit could not be opened, in edit mode

  async function init() {
    isLoading.value = true;
    restoreError.value = '';
    vizwizStore.reset();
    if (options.mode() === 'create') vizwizStore.setId(`visualization-${randomUUID()}`);

    try {
      const { failed } = await loadNodes(options.nodes());
      failedNodes.value = failed;
    } catch (e) {
      console.error('[VisualizationWizard] Failed to load nodes', e);
      failedNodes.value = options.nodes().map((node) => ({ node, reason: 'Failed to load node' }));
    }

    // In edit mode, fill the wizard from the visualization, once its nodes are loaded.
    // A stream that is gone from its node is left for the Layers step to flag.
    if (options.mode() === 'edit') {
      try {
        const visualization = options.visualization();
        if (!visualization) throw new Error('No visualization was given to edit');
        vizwizStore.load(restoreVisualization(visualization, options.registry));
      } catch (e) {
        console.error('[VisualizationWizard] Failed to open the visualization', e);
        restoreError.value = e instanceof Error ? e.message : 'Failed to open the visualization';
      }
    }
    isLoading.value = false;
  }

  /* STEP BUILDING */
  // Descriptor of the type chosen in the Type step, if any
  const selectedDescriptor = computed(() => options.registry.getVisualization(vizwizStore.visualization));

  const completeSteps = computed<WizardStep[]>(() => {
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
        label: `Select Systems & Datasources${descriptor ? ` - ${descriptor.label}` : ''}`,
        short: 'Data',
        component: selectDataComponent,
        // Undefined values fall back to SelectData's defaults.
        props: { supportsCs: descriptor?.supportsCs, requireCs: descriptor?.requireCs },
      },
      { id: 'configure-time', label: 'Configure Time', short: 'Time', component: configureTimeComponent },
      { id: 'configure-layers', label: 'Configure Layers', short: 'Layers', component: configureLayersComponent },
      { id: 'configure-view', label: 'Configure View', short: 'View', component: configureViewComponent },
    ];
  });

  /* NAVIGATION */
  const currentStep = ref(1);
  const componentValid = ref<boolean[]>([]);

  const isLastStep = computed(() => currentStep.value === completeSteps.value.length);
  const activeStep = computed(() => completeSteps.value[currentStep.value - 1]);
  const canAdvance = computed(() => {
    const step = activeStep.value;
    // A step with no component has nothing to validate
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

  /* BUILDING */
  const datastreamStore = useDataStreamStore();

  // What the builders may look up about streams, from the stores.
  const buildContext: BuildContext = {
    getStream(kind, streamId) {
      // TODO: control streams, once the wizard loads them.
      if (kind !== 'datastream') return undefined;
      const datastream = datastreamStore.getDataStreamsById([streamId])[0];
      // getParentNode() throws when the system is unknown, so go through the system.
      const node = datastream?.getParentSystem()?.parentNode;
      if (!datastream || !node) return undefined;
      return { nodeId: node.uuid, systemId: datastream.parentId ?? '', name: datastream.name };
    },
    getField(streamId, path) {
      const field = datastreamStore.getSchemaFields(streamId).find((entry) => entry.path === path);
      if (!field) return undefined;
      // The field's own label, without its parents (e.g. "Altitude", not "Platform Location › Altitude").
      const label = field.label.split(' › ').pop() || field.name;
      return { label, uom: field.uom, type: field.type };
    },
  };

  /** Builds the visualization from the wizard's state. Throws if it cannot be built. */
  function build(): VisualizationConfig {
    return buildVisualization(
      {
        id: vizwizStore.id,
        name: vizwizStore.name.trim(),
        visualization: vizwizStore.visualization,
        time: vizwizStore.time,
        wizard: {
          systemIds: vizwizStore.systemIds,
          datastreamIds: vizwizStore.datastreamIds,
          controlstreamIds: vizwizStore.controlstreamIds,
          layers: vizwizStore.layers,
          views: vizwizStore.views,
        },
      },
      buildContext,
      options.registry,
    );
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
    restoreError,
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
    build,
  };
}
