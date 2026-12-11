// Generic builders: turn what the user configured in the wizard into a `VisualizationConfig`.
// Plain functions with no store: everything about the streams comes from the `BuildContext`.
//
// Order: every layer is built, then each view with the layers drawn on it, then the visualization.
// A layer or view descriptor can adjust its output with `build`; a visualization descriptor
// can replace the whole build with its own `build`.
import type {
    BindingOutput,
    BuildContext,
    BuildInput,
    CustomizeRole,
    FieldOutput,
    LayerConfig,
    LayerCustomizeRole,
    LayerDescriptor,
    LayerOutput,
    SourceOutput,
    ViewConfig,
    ViewDescriptor,
    ViewOutput,
    VisualizationConfig,
} from '../types';
import { VISUALIZATION_CONFIG_VERSION } from '../types/output';
import { getPropertyFields, isCustomizeVisible } from '../config/config';
import type { VisualizationRegistry } from '../registry/createVisualizationRegistry';

/** A field's label with its unit, e.g. `Altitude (m)`. */
export function fieldDisplayLabel(field: FieldOutput): string {
    return field.uom ? `${field.label} (${field.uom})` : field.label;
}

/**
 * Final option values: each shown option's value, or its default when it has none.
 * Options hidden by `showWhen`, or replaced by a role that is on (`isOverridden`), are left out.
 */
export function resolveOptions(
    entries: CustomizeRole[],
    values: Record<string, unknown>,
    isOverridden: (entry: CustomizeRole) => boolean = () => false,
): Record<string, unknown> {
    const options: Record<string, unknown> = {};
    for (const entry of entries) {
        if (!isCustomizeVisible(entry, entries, values) || isOverridden(entry)) continue;
        options[entry.role] = values[entry.role] ?? entry.default;
    }
    return options;
}

/** Gives each stream used by a binding one source, in the order they are first used. */
export class SourceList {
    private readonly byKey = new Map<string, SourceOutput>();

    constructor(private readonly ctx: BuildContext) {}

    /** The source ID of a stream, adding it the first time. Undefined for an unknown stream. */
    sourceId(kind: SourceOutput['kind'], streamId: string): string | undefined {
        const key = `${kind}:${streamId}`;
        const existing = this.byKey.get(key);
        if (existing) return existing.id;

        const stream = this.ctx.getStream(kind, streamId);
        if (!stream) return undefined;
        const source: SourceOutput = { id: `src-${this.byKey.size + 1}`, kind, streamId, ...stream };
        this.byKey.set(key, source);
        return source.id;
    }

    get sources(): SourceOutput[] {
        return [...this.byKey.values()];
    }
}

/**
 * Builds one layer: final options, and a binding for each config role that is on and has a
 * stream. Fields with no picked property are left out. Then the descriptor's `build` step, if any.
 */
export function buildLayer(
    config: LayerConfig,
    descriptor: LayerDescriptor,
    ctx: BuildContext,
    sources: SourceList,
): LayerOutput {
    const isOverridden = (entry: CustomizeRole) =>
        ((entry as LayerCustomizeRole).overrides ?? []).some((roleId) => !!config.roles[roleId]);

    const bindings: Record<string, BindingOutput> = {};
    for (const role of descriptor.config) {
        const binding = config.roles[role.role];
        if (!binding) continue;
        const kind = role.type === 'cs' ? 'controlstream' : 'datastream';
        const streamId = role.type === 'cs' ? binding.controlstreamId : binding.datastreamId;
        const sourceId = streamId && sources.sourceId(kind, streamId);
        if (!streamId || !sourceId) continue;

        const fields: Record<string, FieldOutput> = {};
        for (const field of getPropertyFields(role, binding)) {
            const path = binding.properties[field.key];
            if (!path) continue;
            fields[field.key] = { path, label: path, ...ctx.getField(streamId, path) };
        }
        bindings[role.role] = { kind: 'path', sourceId, fields };
    }

    const output: LayerOutput = {
        id: config.id,
        type: config.layer,
        name: config.name,
        options: resolveOptions(descriptor.customize, config.customize, isOverridden),
        bindings,
    };
    return descriptor.build ? descriptor.build(output, { config, descriptor, ctx }) : output;
}

/** Builds one view with its built layers. Then the descriptor's `build` step, if any. */
export function buildView(
    config: ViewConfig,
    descriptor: ViewDescriptor,
    layers: LayerOutput[],
    ctx: BuildContext,
): ViewOutput {
    const output: ViewOutput = {
        id: `view-${config.view}`,
        type: config.view,
        options: resolveOptions(descriptor.customize, config.customize),
        layers,
    };
    return descriptor.build ? descriptor.build(output, { config, descriptor, ctx }) : output;
}

/**
 * The generic visualization build: each layer on the one view that supports it, each view in
 * the visualization's order, and every stream used.
 * Throws for an unknown visualization type, or a layer with no view to go on.
 */
export function buildVisualizationDefault(
    input: BuildInput,
    ctx: BuildContext,
    registry: VisualizationRegistry,
): VisualizationConfig {
    const visualization = registry.getVisualization(input.visualization);
    if (!visualization) throw new Error(`Unknown visualization type "${input.visualization}"`);

    const sources = new SourceList(ctx);
    const layersByView = new Map<string, LayerOutput[]>();
    for (const config of input.wizard.layers) {
        const descriptor = registry.getLayer(config.layer);
        const view = registry.getLayerView(visualization, config.layer);
        if (!descriptor || !view) {
            throw new Error(`Layer "${config.name}" (${config.layer}) has no view in visualization "${visualization.id}"`);
        }
        const layers = layersByView.get(view.id) ?? [];
        layers.push(buildLayer(config, descriptor, ctx, sources));
        layersByView.set(view.id, layers);
    }

    const views = visualization.views.map((descriptor) => {
        const config = input.wizard.views.find((view) => view.view === descriptor.id) ?? {
            view: descriptor.id,
            customize: {},
        };
        return buildView(config, descriptor, layersByView.get(descriptor.id) ?? [], ctx);
    });

    return {
        version: VISUALIZATION_CONFIG_VERSION,
        id: input.id,
        name: input.name,
        type: visualization.id,
        time: input.time ?? { mode: 'realtime' },
        sources: sources.sources,
        views,
        wizard: input.wizard,
    };
}

/**
 * Builds a visualization: the visualization's own `build` when it has one, else the generic one.
 * The output is plain JSON (a deep copy), so it shares nothing with the input or the wizard.
 */
export function buildVisualization(
    input: BuildInput,
    ctx: BuildContext,
    registry: VisualizationRegistry,
): VisualizationConfig {
    const visualization = registry.getVisualization(input.visualization);
    const build = visualization?.build ?? buildVisualizationDefault;
    return JSON.parse(JSON.stringify(build(input, ctx, registry)));
}
