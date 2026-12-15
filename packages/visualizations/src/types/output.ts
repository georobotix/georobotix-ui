// The generic visualization a builder outputs: plain JSON that any app turns into its own
// rendering with an adapter
//
// It holds what the user meant, not how one app renders it:
// - no functions, handler strings or osh-js classes
// - no endpoints or credentials: streams are referenced by node, system and stream ID
// - no app layout (containers, css, grid position)
// - final, flat option values: defaults filled in, hidden and overridden options left out
import type { LayerConfig, ViewConfig } from './config';
import type { VisualizationLayer } from './layer';

/** Version of the output format. Raised when the shape changes, so saved visualizations can be migrated. */
export const VISUALIZATION_CONFIG_VERSION = 1;

/** Default `masterTimeRefreshRate` of a replay, in milliseconds. */
export const DEFAULT_MASTER_TIME_REFRESH_RATE = 250;

/**
 * When the data is read from. Every source of the visualization shares it.
 * - realtime: the newest observations, as they arrive
 * - replay: archived observations
 *   - startTime / endTime: ISO 8601 times. Left out, the app infers them from the sources' data.
 *   - masterTimeRefreshRate: how often the replay clock ticks, in milliseconds
 */
export type VisualizationTime =
    | { mode: 'realtime' }
    | { mode: 'replay'; startTime?: string; endTime?: string; masterTimeRefreshRate: number };

/**
 * One stream a visualization reads from or sends to. Bindings point at it by `id`.
 * - id: local to the visualization, e.g. `src-1`
 * - kind: a datastream (read) or a control stream (sent to)
 * - nodeId: the node's `uuid`, as given to the wizard. The app looks up its endpoint and credentials.
 * - systemId / streamId: OSH IDs of the system and the stream on that node
 * - name: the stream's name, for display
 */
export interface SourceOutput {
    id: string;
    kind: 'datastream' | 'controlstream';
    nodeId: string;
    systemId: string;
    streamId: string;
    name: string;
}

/**
 * One picked property of a stream's records.
 * - path: dot path from the record root, e.g. `location.lat`
 * - label / uom / type: from the stream's schema, so adapters never need the schema
 */
export interface FieldOutput {
    path: string;
    label: string;
    uom?: string;
    type?: string;
}

/**
 * What a layer's config role reads: properties of one source, by field key (`value`, or
 * `lat` / `lon` / `alt` for split coordinates). Custom function bindings (MorpheusX-style)
 * are to be added later as another `kind`.
 */
export interface BindingOutput {
    kind: 'path';
    sourceId: string;
    fields: Record<string, FieldOutput>;
}

/**
 * One built layer.
 * - id / name: from the wizard
 * - type: the layer type, e.g. `CurveLayer`
 * - options: final static values, by customize role
 * - bindings: the config roles in use, by role
 */
export interface LayerOutput {
    id: string;
    type: VisualizationLayer;
    name: string;
    options: Record<string, unknown>;
    bindings: Record<string, BindingOutput>;
}

/**
 * One built view, with the layers drawn on it in draw order.
 * - id: unique within the visualization
 * - type: the view ID, e.g. `chart`
 * - options: final static values, by customize role
 */
export interface ViewOutput {
    id: string;
    type: string;
    options: Record<string, unknown>;
    layers: LayerOutput[];
}

/**
 * The wizard's state: what a visualization is built from, and what `restoreVisualization`
 * gives back from a built one so it can be edited again.
 */
export interface WizardState {
    systemIds: string[];
    datastreamIds: string[];
    controlstreamIds: string[];
    layers: LayerConfig[];
    views: ViewConfig[];
}

/**
 * A built visualization: what the wizard emits on submit.
 * - version: `VISUALIZATION_CONFIG_VERSION` when it was built
 * - id / name: from the wizard
 * - type: the visualization ID, e.g. `chart`
 * - time: when the data is read from
 * - sources: every stream used by a binding
 * - views: the built views, in the visualization's order
 * It holds everything needed to edit it again: `restoreVisualization` rebuilds the wizard state from it.
 */
export interface VisualizationConfig {
    version: number;
    id: string;
    name: string;
    type: string;
    time: VisualizationTime;
    sources: SourceOutput[];
    views: ViewOutput[];
}

/** What a builder may look up about the streams. The wizard provides it from its stores. */
export interface BuildContext {
    /** The node, system and name of a stream, if it is known. */
    getStream(kind: SourceOutput['kind'], streamId: string): { nodeId: string; systemId: string; name: string } | undefined;
    /** Label, unit and type of a stream's record field, if it is known. */
    getField(streamId: string, path: string): { label: string; uom?: string; type?: string } | undefined;
}

/** What a visualization is built from, and what `restoreVisualization` gives back. */
export interface BuildInput {
    id: string;
    name: string;
    visualization: string;
    time?: VisualizationTime;
    wizard: WizardState;
}
