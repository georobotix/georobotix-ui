import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { OSHDatastream } from '../services/osh-connection.service';

// Ported from MorpheusX's vizwiz.store.ts.

// TODO: replace with the VisualizationCustomizationOptions type once visualizations are ported.
export type VisualizationCustomizationOptions = Record<string, any>;

export interface WizardConfig {
  id: string;
  visualizationType: string;
  systems: string[];
  datastreamIds: string[];
  controlstreamIds: string[];
  dsConfig: Record<string, Record<string, any>>;
  csConfig: Record<string, Record<string, any>>;
  visualizationCustomizationOptions: VisualizationCustomizationOptions;
}

export const useVizWizStore = defineStore('vizwiz', () => {
  const id = ref<string>('');
  const visualizationType = ref<string>('');
  const systems = ref<string[]>([]); // System IDs
  const datastreams = ref<OSHDatastream[]>([]); // OSH Datastream objects
  const controlstreams = ref<any[]>([]); // OSH Controlstream objects

  // Datastream-scoped configs and customization
  const dsConfig = ref<Record<string, Record<string, any>>>({});
  const csConfig = ref<Record<string, Record<string, any>>>({});

  const visualizationCustomizationOptions = ref<VisualizationCustomizationOptions>({});

  const setId = (val: string): void => {
    id.value = val;
  };

  const setType = (type: string): void => {
    visualizationType.value = type;
  };

  const setSystems = (val: string[]): void => {
    systems.value = val;
  };

  const setDatastreams = (val: OSHDatastream[]): void => {
    datastreams.value = val;
  };

  const setControlstreams = (val: any[]): void => {
    controlstreams.value = val;
  };

  const updateDsConfig = (role: string, patch: Partial<Record<string, any>>) => {
    if (!dsConfig.value[role]) {
      dsConfig.value[role] = {};
    }
    dsConfig.value[role] = {
      ...dsConfig.value[role],
      ...patch,
    };
  };

  const updateCsConfig = (role: string, patch: Partial<Record<string, any>>) => {
    if (!csConfig.value[role]) {
      csConfig.value[role] = {};
    }
    csConfig.value[role] = {
      ...csConfig.value[role],
      ...patch,
    };
  };

  const setVisualizationCustomizationOptions = (options: VisualizationCustomizationOptions) => {
    visualizationCustomizationOptions.value = options;
  };

  const updateVisualizationCustomizationOptions = (patch: Partial<VisualizationCustomizationOptions>) => {
    visualizationCustomizationOptions.value = {
      ...visualizationCustomizationOptions.value,
      ...patch,
    };
  };

  const resetDsConfig = () => {
    dsConfig.value = {};
  };

  const resetCsConfig = () => {
    csConfig.value = {};
  };

  // Clear viz wiz EXCLUDING ID
  const clear = () => {
    visualizationType.value = '';
    systems.value = [];
    datastreams.value = [];
    controlstreams.value = [];
    dsConfig.value = {};
    csConfig.value = {};
    visualizationCustomizationOptions.value = {};
  };

  // RESET STORE STATE
  const reset = () => {
    id.value = '';
    clear();
  };

  // RETURN STORE STATE -> For saving in visualization
  const getWizardConfig = (): WizardConfig => {
    return {
      id: id.value,
      visualizationType: visualizationType.value,
      systems: systems.value,
      datastreamIds: getStreamIds(datastreams.value),
      controlstreamIds: getStreamIds(controlstreams.value),
      dsConfig: dsConfig.value,
      csConfig: csConfig.value,
      visualizationCustomizationOptions: visualizationCustomizationOptions.value,
    };
  };

  return {
    id,
    visualizationType,
    systems,
    datastreams,
    controlstreams,
    dsConfig,
    csConfig,
    visualizationCustomizationOptions,
    setId,
    setType,
    setSystems,
    setDatastreams,
    setControlstreams,
    updateDsConfig,
    updateCsConfig,
    setVisualizationCustomizationOptions,
    updateVisualizationCustomizationOptions,
    clear,
    reset,
    resetDsConfig,
    resetCsConfig,
    getWizardConfig,
  };
});

export function getStreamIds(streams: { id: string }[] | null): string[] {
  if (!streams) return [];
  return streams.map((stream) => stream.id);
}
