import type { LayerDescriptor } from './layer';
import type { ViewDescriptor } from './view';
import type { VisualizationDescriptor } from './visualization';

/**
 * A set of layers, views and visualizations from one source, e.g. this package's `oshCatalog`
 * or a private package's own catalog. `createVisualizationRegistry` combines catalogs.
 * A catalog may use layers and views from another catalog, as long as both are registered.
 * - id: Unique identifier for the catalog, used in error messages
 */
export interface VisualizationCatalog {
    id: string;
    layers: LayerDescriptor[];
    views: ViewDescriptor[];
    visualizations: VisualizationDescriptor[];
}
