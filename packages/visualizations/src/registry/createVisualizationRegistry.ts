import type {
    LayerDescriptor,
    ViewDescriptor,
    VisualizationCatalog,
    VisualizationDescriptor,
} from '../types';

/** Every layer, view and visualization from one or more catalogs, with lookups. */
export interface VisualizationRegistry {
    layers: LayerDescriptor[];
    views: ViewDescriptor[];
    visualizations: VisualizationDescriptor[];
    getLayer(layer: string): LayerDescriptor | undefined;
    getView(id: string): ViewDescriptor | undefined;
    getVisualization(id: string): VisualizationDescriptor | undefined;
    /** The layers a visualization allows: its `layers`, or else every layer of its views. */
    getAllowedLayers(visualization: VisualizationDescriptor): LayerDescriptor[];
    /** The view of a visualization that a layer goes on: the one view that supports it. */
    getLayerView(visualization: VisualizationDescriptor, layer: string): ViewDescriptor | undefined;
}

function allowedLayers(visualization: VisualizationDescriptor): LayerDescriptor[] {
    if (visualization.layers) return visualization.layers;
    const layers = visualization.views.flatMap((view) => view.layers);
    return layers.filter((layer, index) => layers.findIndex((l) => l.layer === layer.layer) === index);
}

function viewsSupporting(visualization: VisualizationDescriptor, layer: string): ViewDescriptor[] {
    return visualization.views.filter((view) => view.layers.some((l) => l.layer === layer));
}

/** Adds each entry to a map by key, throwing if two catalogs use the same key. */
function addUnique<T>(
    map: Map<string, { entry: T; catalog: string }>,
    kind: string,
    key: string,
    entry: T,
    catalog: string,
) {
    const existing = map.get(key);
    if (existing) {
        throw new Error(`Duplicate ${kind} "${key}" in catalog "${catalog}" (already in catalog "${existing.catalog}")`);
    }
    map.set(key, { entry, catalog });
}

/**
 * Combines catalogs into one registry, e.g. `createVisualizationRegistry(oshCatalog, privateCatalog)`.
 *
 * Throws if:
 * - two layers, views or visualizations share an ID
 * - a view uses a layer, or a visualization uses a view, that no catalog registers
 * - a visualization allows a layer that none of its views support, or that more than one supports
 * - a visualization has a default layer it does not allow, or more than one default layer on a
 *   view that holds only one layer
 * - a layer has a role that is both `multiple` and `split` (the wizard can show only one picker)
 */
export function createVisualizationRegistry(...catalogs: VisualizationCatalog[]): VisualizationRegistry {
    const layers = new Map<string, { entry: LayerDescriptor; catalog: string }>();
    const views = new Map<string, { entry: ViewDescriptor; catalog: string }>();
    const visualizations = new Map<string, { entry: VisualizationDescriptor; catalog: string }>();

    for (const catalog of catalogs) {
        catalog.layers.forEach((layer) => addUnique(layers, 'layer', layer.layer, layer, catalog.id));
        catalog.views.forEach((view) => addUnique(views, 'view', view.id, view, catalog.id));
        catalog.visualizations.forEach((viz) => addUnique(visualizations, 'visualization', viz.id, viz, catalog.id));
    }

    for (const { entry: layer } of layers.values()) {
        for (const role of layer.config) {
            if (role.multiple && role.split) {
                throw new Error(`Layer "${layer.layer}" has role "${role.role}" that is both multiple and split, which the wizard cannot show`);
            }
        }
    }

    for (const { entry: view } of views.values()) {
        for (const layer of view.layers) {
            if (!layers.has(layer.layer)) {
                throw new Error(`View "${view.id}" uses layer "${layer.layer}", which no catalog registers`);
            }
        }
    }

    for (const { entry: viz } of visualizations.values()) {
        for (const view of viz.views) {
            if (!views.has(view.id)) {
                throw new Error(`Visualization "${viz.id}" uses view "${view.id}", which no catalog registers`);
            }
        }
        for (const layer of allowedLayers(viz)) {
            const supporting = viewsSupporting(viz, layer.layer);
            if (supporting.length === 0) {
                throw new Error(`Visualization "${viz.id}" allows layer "${layer.layer}", which none of its views support`);
            }
            if (supporting.length > 1) {
                const ids = supporting.map((view) => view.id).join(', ');
                throw new Error(`Visualization "${viz.id}" allows layer "${layer.layer}", which more than one of its views support (${ids})`);
            }
        }
        const allowed = new Set(allowedLayers(viz).map((layer) => layer.layer));
        const defaultsPerView = new Map<string, number>();
        for (const { layer } of viz.defaultLayers ?? []) {
            if (!allowed.has(layer.layer)) {
                throw new Error(`Visualization "${viz.id}" has default layer "${layer.layer}", which it does not allow`);
            }
            const view = viewsSupporting(viz, layer.layer)[0]!;
            const count = (defaultsPerView.get(view.id) ?? 0) + 1;
            defaultsPerView.set(view.id, count);
            if (count > 1 && !view.supportsMultipleLayers) {
                throw new Error(`Visualization "${viz.id}" has more than one default layer on view "${view.id}", which holds only one layer`);
            }
        }
    }

    return {
        layers: [...layers.values()].map(({ entry }) => entry),
        views: [...views.values()].map(({ entry }) => entry),
        visualizations: [...visualizations.values()].map(({ entry }) => entry),
        getLayer: (layer) => layers.get(layer)?.entry,
        getView: (id) => views.get(id)?.entry,
        getVisualization: (id) => visualizations.get(id)?.entry,
        getAllowedLayers: allowedLayers,
        getLayerView: (visualization, layer) => {
            const supporting = viewsSupporting(visualization, layer);
            return supporting.length === 1 ? supporting[0] : undefined;
        },
    };
}
