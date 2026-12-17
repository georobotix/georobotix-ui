// Public entry point for @georobotix/visualizations: every public layer, view and visualization,
// their types, and the registry that combines them with other catalogs.

export type * from './types';

export { oshCatalog } from './catalog';
export { createVisualizationRegistry, type VisualizationRegistry } from './registry/createVisualizationRegistry';
export {
    createDefaultLayers,
    createLayerConfig,
    createRoleBinding,
    createViewConfig,
    getMultipleProperties,
    getPropertyFields,
    isCustomizeVisible,
    isLayerComplete,
    multiplePropertyKey,
    setMultipleProperties,
} from './config/config';
export { DEFAULT_MASTER_TIME_REFRESH_RATE, VISUALIZATION_CONFIG_VERSION } from './types/output';
export {
    buildLayer,
    buildView,
    buildVisualization,
    buildVisualizationDefault,
    fieldDisplayLabel,
    resolveOptions,
    SourceList,
} from './build/build';
export {
    restoreCustomize,
    restoreLayer,
    restoreView,
    restoreVisualization,
    restoreVisualizationDefault,
} from './build/restore';
export { iconKey, isIconValue, resolveIcon } from './icons/icons';

// Layers
export * from './layers/common';
export * from './layers/curve.layer';
export * from './layers/frustum.layer';
export * from './layers/pointmarker.layer';
export * from './layers/video.layer';

// Views
export * from './views/chart.view';
export * from './views/map.view';
export * from './views/video.view';

// Visualizations
export * from './visualizations/chart/chart.viz';
export * from './visualizations/map.viz';
export * from './visualizations/video.viz';
