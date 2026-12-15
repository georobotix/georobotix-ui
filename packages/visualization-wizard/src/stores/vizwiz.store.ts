import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import {
  createDefaultLayers,
  createViewConfig,
  DEFAULT_MASTER_TIME_REFRESH_RATE,
  type BuildInput,
  type LayerConfig,
  type ViewConfig,
  type VisualizationDescriptor,
  type VisualizationTime,
} from '@georobotix/visualizations';
import { useDataStreamStore } from './datastream.store';

export const useVizWizStore = defineStore('vizwiz', () => {
  const datastreamStore = useDataStreamStore();

  const id = ref('');
  const name = ref('');

  /* STEP 1: SELECT TYPE */
  const visualization = ref(''); // Visualization type ID

  /* STEP 2: SELECT DATA */
  const systemIds = ref<string[]>([]);
  const datastreamIds = ref<string[]>([]);
  const controlstreamIds = ref<string[]>([]);

  /** The selected datastreams, from the datastream store. */
  const selectedDatastreams = computed(() => datastreamStore.getDataStreamsById(datastreamIds.value));

  /* STEP 3: CONFIGURE TIME */
  // Kept as separate fields, so switching to realtime and back keeps the replay values.
  const timeMode = ref<VisualizationTime['mode']>('realtime');
  const startTime = ref<string | undefined>(); // ISO 8601. Empty: inferred from the data.
  const endTime = ref<string | undefined>(); // ISO 8601. Empty: inferred from the data.
  const masterTimeRefreshRate = ref(DEFAULT_MASTER_TIME_REFRESH_RATE); // Milliseconds

  /** The time to build the visualization with: replay values only in replay mode. */
  const time = computed<VisualizationTime>(() =>
    timeMode.value === 'replay'
      ? {
          mode: 'replay',
          // Left out rather than undefined, so the output stays plain JSON.
          ...(startTime.value ? { startTime: startTime.value } : {}),
          ...(endTime.value ? { endTime: endTime.value } : {}),
          masterTimeRefreshRate: masterTimeRefreshRate.value,
        }
      : { mode: 'realtime' },
  );

  /* STEP 4: CONFIGURE LAYERS */
  const layers = ref<LayerConfig[]>([]); // In draw order

  /* STEP 5: CONFIGURE VIEW(S) */
  const views = ref<ViewConfig[]>([]); // One per view of the visualization, in its order

  const setId = (val: string) => {
    id.value = val;
  };

  const setName = (val: string) => {
    name.value = val;
  };

  let nextLayerId = 0;
  /** A layer ID not used yet. */
  const newLayerId = () => `layer-${Date.now()}-${nextLayerId++}`;

  /**
   * Sets the type and starts over from step 2, with the type's default layers and one view config
   * per view of the type.
   */
  const setVisualization = (descriptor: VisualizationDescriptor | undefined) => {
    visualization.value = descriptor?.id ?? '';
    name.value = descriptor?.label ?? '';
    systemIds.value = [];
    datastreamIds.value = [];
    controlstreamIds.value = [];
    layers.value = descriptor ? createDefaultLayers(descriptor, { newId: newLayerId }) : [];
    views.value = descriptor?.views.map(createViewConfig) ?? [];
  };

  /** Sets the time, or the defaults (realtime, 250 ms refresh) when none is given. */
  const setTime = (val: VisualizationTime | undefined) => {
    timeMode.value = val?.mode ?? 'realtime';
    startTime.value = val?.mode === 'replay' ? val.startTime : undefined;
    endTime.value = val?.mode === 'replay' ? val.endTime : undefined;
    masterTimeRefreshRate.value =
      val?.mode === 'replay' ? val.masterTimeRefreshRate : DEFAULT_MASTER_TIME_REFRESH_RATE;
  };

  const setSystems = (ids: string[]) => {
    systemIds.value = ids;
  };

  /** Sets the datastreams. Layer roles bound to a deselected one lose their datastream and properties. */
  const setDatastreams = (ids: string[]) => {
    datastreamIds.value = ids;
    for (const layer of layers.value) {
      for (const binding of Object.values(layer.roles)) {
        if (binding.datastreamId && !ids.includes(binding.datastreamId)) {
          binding.datastreamId = undefined;
          binding.properties = {};
        }
      }
    }
  };

  /** Sets the control streams. Layer roles bound to a deselected one lose their control stream. */
  const setControlstreams = (ids: string[]) => {
    controlstreamIds.value = ids;
    for (const layer of layers.value) {
      for (const binding of Object.values(layer.roles)) {
        if (binding.controlstreamId && !ids.includes(binding.controlstreamId)) {
          binding.controlstreamId = undefined;
          binding.properties = {};
        }
      }
    }
  };

  /** A layer name not used yet: "Curve", then "Curve 2", ... */
  const uniqueLayerName = (base: string) => {
    const names = new Set(layers.value.map((layer) => layer.name));
    if (!names.has(base)) return base;
    let n = 2;
    while (names.has(`${base} ${n}`)) n++;
    return `${base} ${n}`;
  };

  /** Adds a layer at the end, or at `index`. */
  const addLayer = (layer: LayerConfig, index = layers.value.length) => {
    layers.value.splice(index, 0, layer);
  };

  const removeLayer = (layerId: string) => {
    layers.value = layers.value.filter((layer) => layer.id !== layerId);
  };

  /** Moves a layer to another position in the draw order. */
  const moveLayer = (from: number, to: number) => {
    const [moved] = layers.value.splice(from, 1);
    if (moved) layers.value.splice(to, 0, moved);
  };

  /** Adds a copy of a layer right after it, under `newId`. Returns the copy. */
  const duplicateLayer = (layerId: string, newId: string): LayerConfig | undefined => {
    const index = layers.value.findIndex((layer) => layer.id === layerId);
    const source = layers.value[index];
    if (!source) return undefined;
    const copy: LayerConfig = {
      // Plain copy: structuredClone can't clone reactive proxies.
      ...(JSON.parse(JSON.stringify(source)) as LayerConfig),
      id: newId,
      name: uniqueLayerName(`${source.name} (copy)`),
    };
    addLayer(copy, index + 1);
    return copy;
  };

  /** Merges values into a view's customize. */
  const updateView = (viewId: string, customize: Record<string, unknown>) => {
    const view = views.value.find((entry) => entry.view === viewId);
    if (view) view.customize = { ...view.customize, ...customize };
  };

  const reset = () => {
    id.value = '';
    setVisualization(undefined);
    setTime(undefined);
  };

  /**
   * Sets every field from a saved state, e.g. one `restoreVisualization` gave back, to edit it.
   * Unlike the setters above, it clears and unbinds nothing.
   */
  const load = (state: BuildInput) => {
    id.value = state.id;
    name.value = state.name;
    visualization.value = state.visualization;
    systemIds.value = [...state.wizard.systemIds];
    datastreamIds.value = [...state.wizard.datastreamIds];
    controlstreamIds.value = [...state.wizard.controlstreamIds];
    setTime(state.time);
    layers.value = state.wizard.layers;
    views.value = state.wizard.views;
  };

  return {
    id,
    name,
    visualization,
    systemIds,
    datastreamIds,
    controlstreamIds,
    selectedDatastreams,
    timeMode,
    startTime,
    endTime,
    masterTimeRefreshRate,
    time,
    layers,
    views,
    setId,
    setName,
    setVisualization,
    setTime,
    setSystems,
    setDatastreams,
    setControlstreams,
    uniqueLayerName,
    newLayerId,
    addLayer,
    removeLayer,
    moveLayer,
    duplicateLayer,
    updateView,
    reset,
    load,
  };
});
