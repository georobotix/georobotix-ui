import type { Component } from 'vue';
import type { LayerDescriptor } from './layer';
import type { BuildContext, BuildInput, VisualizationConfig } from './output';
import type { ViewDescriptor } from './view';
import type { VisualizationRegistry } from '../registry/createVisualizationRegistry';

/**
 * Builds a whole visualization, in place of the generic builder. It can call
 * `buildVisualizationDefault` and adjust the result.
 */
export type VisualizationBuilder = (
    input: BuildInput,
    ctx: BuildContext,
    registry: VisualizationRegistry,
) => VisualizationConfig;

/**
 * Turns a built visualization back into what it was built from, in place of the generic restore.
 * Needed by a visualization with its own `build`. It can call `restoreVisualizationDefault`.
 */
export type VisualizationRestorer = (output: VisualizationConfig, registry: VisualizationRegistry) => BuildInput;

/**
 * A layer a new visualization starts with, before the user adds any. It is an ordinary layer:
 * the user can still edit, move or remove it.
 * - layer: the layer type. Must be one of the layers the visualization allows.
 * - name: optional display name. Defaults to the layer's label, made unique ("Curve", "Curve 2", ...).
 * - customize: optional static values that replace the layer's defaults (e.g. a line color)
 */
export interface DefaultLayer {
    layer: LayerDescriptor;
    name?: string;
    customize?: Record<string, unknown>;
}

/**
 * Define a visualization: what the user picks in the wizard's Type step.
 * A grouping of one or more views and the layers allowed on them.
 * - id: Unique identifier for the visualization
 * - label: Human-readable name of the visualization
 * - description: Brief description of the visualization
 * - icon: Lucide icon component shown on the visualization's card in the wizard
 * - views: The views the visualization is made of (e.g. a video view plus a PTZ controller view)
 * - layers: The layers allowed in this visualization. Each must be supported by exactly one of
 *   its views, which is the view it goes on. Leave it out to allow every layer of every view.
 * - defaultLayers: Optional; the layers a new visualization of this type starts with, in draw order.
 *   Leave it out to start with none.
 * - supportsCs: Whether a visualization supports control streams
 * - requireCs: Whether a visualization requires control streams
 * - build: Optional; builds the visualization in place of the generic builder
 * - restore: Optional; restores it in place of the generic restore. Give one with every `build`.
 */
export interface VisualizationDescriptor {
    id: string;
    label: string;
    description: string;
    icon: Component;
    views: ViewDescriptor[];
    layers?: LayerDescriptor[];
    defaultLayers?: DefaultLayer[];
    supportsCs: boolean;
    requireCs: boolean;
    build?: VisualizationBuilder;
    restore?: VisualizationRestorer;
}
