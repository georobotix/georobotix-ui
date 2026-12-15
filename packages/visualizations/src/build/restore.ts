// Generic restore: turns a built `VisualizationConfig` back into what it was built from, so it can
// be opened in the wizard again. The reverse of the builders in `build.ts`.
//
// Order: each view's and layer's `restore` step first (undoing its `build` step), then the
// generic restore. A visualization descriptor can replace the whole restore with its own `restore`.
//
// What a built visualization no longer holds comes back as defaults: values of hidden or
// overridden options, and streams picked in the wizard but never bound to a layer.
import type {
    BuildInput,
    CustomizeRole,
    LayerConfig,
    LayerDescriptor,
    LayerOutput,
    RoleBinding,
    SourceOutput,
    ViewConfig,
    ViewDescriptor,
    ViewOutput,
    VisualizationConfig,
} from '../types';
import { VISUALIZATION_CONFIG_VERSION } from '../types/output';
import type { VisualizationRegistry } from '../registry/createVisualizationRegistry';

/** Every option of a descriptor: its value in `options`, or its default when it has none. */
export function restoreCustomize(entries: CustomizeRole[], options: Record<string, unknown>): Record<string, unknown> {
    return Object.fromEntries(
        entries.map((entry) => [entry.role, entry.role in options ? options[entry.role] : entry.default]),
    );
}

/** `base`, then `base 2`, `base 3`, ...: the first one not in `taken`, which it is then added to. */
function createUniqueName(taken: Set<string>) {
    return (base: string) => {
        let name = base;
        for (let n = 2; taken.has(name); n++) name = `${base} ${n}`;
        taken.add(name);
        return name;
    };
}

/**
 * Restores one layer from its output (after its `restore` step): a role for each binding,
 * with the stream of the binding's source and the path of each field.
 * Throws for a binding whose source is not in `sources`.
 */
export function restoreLayer(
    output: LayerOutput,
    descriptor: LayerDescriptor,
    sources: Map<string, SourceOutput>,
): LayerConfig {
    const roles: Record<string, RoleBinding> = {};
    for (const role of descriptor.config) {
        const binding = output.bindings[role.role];
        if (!binding) continue;
        const source = sources.get(binding.sourceId);
        if (!source) {
            throw new Error(`Layer "${output.name}" reads from source "${binding.sourceId}", which is not in the visualization`);
        }
        const properties = Object.fromEntries(Object.entries(binding.fields).map(([key, field]) => [key, field.path]));
        roles[role.role] = {
            ...(role.type === 'cs' ? { controlstreamId: source.streamId } : { datastreamId: source.streamId }),
            splitCoordinates: !!role.splitCoordinates && ('lat' in properties || 'lon' in properties),
            properties,
        };
    }

    return {
        id: output.id,
        name: output.name,
        layer: descriptor.layer,
        roles,
        customize: restoreCustomize(descriptor.customize, output.options),
    };
}

/** Restores one view from its output (after its `restore` step). Its layers are restored apart. */
export function restoreView(output: ViewOutput, descriptor: ViewDescriptor): ViewConfig {
    return { view: descriptor.id, customize: restoreCustomize(descriptor.customize, output.options) };
}

/**
 * The generic restore: the layers of every view in order, a view config for each view of the
 * visualization, and the systems and streams of the sources.
 * Throws for an unknown visualization, view or layer type, or a binding with no source.
 */
export function restoreVisualizationDefault(
    output: VisualizationConfig,
    registry: VisualizationRegistry,
): BuildInput {
    const visualization = registry.getVisualization(output.type);
    if (!visualization) throw new Error(`Unknown visualization type "${output.type}"`);

    const sources = new Map(output.sources.map((source) => [source.id, source]));
    const uniqueName = createUniqueName(new Set(output.views.flatMap((view) => view.layers.map((layer) => layer.name))));

    const layers: LayerConfig[] = [];
    const views: ViewConfig[] = [];
    for (const descriptor of visualization.views) {
        const view = output.views.find((entry) => entry.type === descriptor.id);
        if (!view) {
            // Not in the output: start it over with its defaults.
            views.push(restoreView({ id: `view-${descriptor.id}`, type: descriptor.id, options: {}, layers: [] }, descriptor));
            continue;
        }
        const restoredView = descriptor.restore ? descriptor.restore(view, { descriptor }) : view;
        views.push(restoreView(restoredView, descriptor));

        for (const layer of view.layers) {
            const layerDescriptor = registry.getLayer(layer.type);
            if (!layerDescriptor) throw new Error(`Layer "${layer.name}" has unknown layer type "${layer.type}"`);
            const restoredLayer = layerDescriptor.restore
                ? layerDescriptor.restore(layer, { descriptor: layerDescriptor, uniqueName })
                : layer;
            layers.push(restoreLayer(restoredLayer, layerDescriptor, sources));
        }
    }

    const unknownView = output.views.find((view) => !visualization.views.some((descriptor) => descriptor.id === view.type));
    if (unknownView) {
        throw new Error(`View "${unknownView.type}" is not a view of visualization "${visualization.id}"`);
    }

    const unique = (ids: string[]) => [...new Set(ids)];
    const streamIds = (kind: SourceOutput['kind']) =>
        unique(output.sources.filter((source) => source.kind === kind).map((source) => source.streamId));

    return {
        id: output.id,
        name: output.name,
        visualization: visualization.id,
        time: output.time,
        wizard: {
            systemIds: unique(output.sources.map((source) => source.systemId)),
            datastreamIds: streamIds('datastream'),
            controlstreamIds: streamIds('controlstream'),
            layers,
            views,
        },
    };
}

/**
 * Restores what a visualization was built from, so it can be edited in the wizard again:
 * the visualization's own `restore` when it has one, else the generic one.
 * Throws for an output from a newer format, or one this registry cannot restore.
 * The result is plain JSON (a deep copy), so it shares nothing with the output.
 */
export function restoreVisualization(output: VisualizationConfig, registry: VisualizationRegistry): BuildInput {
    if (typeof output.version !== 'number' || output.version > VISUALIZATION_CONFIG_VERSION) {
        throw new Error(
            `Visualization format version ${output.version} is not supported (up to ${VISUALIZATION_CONFIG_VERSION})`,
        );
    }
    const visualization = registry.getVisualization(output.type);
    const restore = visualization?.restore ?? restoreVisualizationDefault;
    return JSON.parse(JSON.stringify(restore(output, registry)));
}
