import type { Component } from 'vue';
import type { LayerConfig } from './config';
import type { CustomizeRole } from './customize';
import type { BuildContext, LayerOutput } from './output';

/**
 * Define a "role" (e.g. location, bearing, etc.) for configuration: a DYNAMIC value of a layer,
 * mapped to a datastream property in the wizard's Config tab.
 * - role: the role name used in vizwiz
 * - label: the name of the role to display
 * - description: a short 1 sentence description of the role and its purpose in relation to the viz type
 * - type: Either "ds" or "cs" of whether to render a datasource or controlstream picker
 * - required: whether the role is required, making it selected/checked by default
 * - showPropertySelector?: optional flag of whether the role asks to select properties (e.g. mission builder does not show property selector for any roles)
 * - multiple?: optional flag of whether the role can have multiple properties selected in ds/cs picker.
 *   They are saved as `value`, `value2`, `value3`, ... in the order picked; adapters combine them
 * - split?: optional; offers a switch to pick the parts of a vector as separate properties (e.g. a location's
 *   lat / lon / alt). Only roles with it list the parts of vectors; others pick a vector whole
 */
export interface LayerConfigRole {
    role: string;
    label: string;
    description: string;
    type: 'ds' | 'cs';
    required: boolean;
    showPropertySelector?: boolean; // Default: TRUE
    multiple?: boolean; // Default: FALSE
    split?: RoleSplit; // Default: none
}

/**
 * How a role's value can be picked as separate properties instead of one vector.
 * - label: the switch's text, e.g. "Use separate Lat / Lon / Alt fields"
 * - fields: one property picker each, in order. `key` is the field's key in the output.
 *   Optional fields may be left empty.
 */
export interface RoleSplit {
    label: string;
    fields: { key: string; label: string; optional?: boolean }[];
}

/**
 * A STATIC value of a layer, set in the wizard's Style tab. See `CustomizeRole`.
 * - overrides: config role IDs that, when used, replace this value (e.g. icon overridden by getIcon)
 */
export type LayerCustomizeRole = CustomizeRole & {
    overrides?: string[];
};

/**
 * Every layer type ID, as the keys of this interface (the values are unused).
 *
 * Another package adds its own layer types by augmenting this interface:
 *
 *   declare module '@georobotix/visualizations' {
 *     interface VisualizationLayerMap {
 *       MyLayer: true;
 *     }
 *   }
 */
export interface VisualizationLayerMap {
    // osh-js layers
    // AudioDataLayer: true;
    // BinaryDataLayer: true;
    // CoPlanarPolygonLayer: true;
    CurveLayer: true;
    // DataLayer: true;
    // EllipseLayer: true;
    FrustumLayer: true;
    // ImageDrapingLayer: true;
    // LoB: true;
    PointMarkerLayer: true;
    // PolygonLayer: true;
    // PolylineLayer: true;
    VideoDataLayer: true;
    // Not osh-js layers
    // PtzControlLayer: true;
}

/** Any layer type ID, from this package or from a package that extends it. */
export type VisualizationLayer = Extract<keyof VisualizationLayerMap, string>;

/**
 * Define everything a layer type needs in the wizard's Layers step
 * - layer: the layer type ID
 * - label: the name of the layer to display
 * - description: one sentence on what the layer shows
 * - icon: Lucide icon component shown next to the layer
 * - config: the dynamic roles, mapped to a datastream property in the Config tab
 * - customize: the static values, set in the Style tab
 */
export interface LayerDescriptor {
    layer: VisualizationLayer;
    label: string;
    description: string;
    icon: Component;
    config: LayerConfigRole[];
    customize: LayerCustomizeRole[];
    /** Optional; adjusts the generic build of the layer (e.g. a name from its bound property). */
    build?: LayerBuildStep;
    /** Optional; undoes what `build` adjusted, so the wizard shows what the user set. */
    restore?: LayerRestoreStep;
}

/** Adjusts a layer's generic build output. Gets the output and what it was built from. */
export type LayerBuildStep = (
    output: LayerOutput,
    input: { config: LayerConfig; descriptor: LayerDescriptor; ctx: BuildContext },
) => LayerOutput;

/**
 * Undoes a layer's `build` step on its output, before the generic restore turns it back into a
 * layer config. E.g. a name that `build` made from a property goes back to the default name.
 * - uniqueName: a name no other layer of the visualization has yet: `base`, then `base 2`, ...
 */
export type LayerRestoreStep = (
    output: LayerOutput,
    input: { descriptor: LayerDescriptor; uniqueName: (base: string) => string },
) => LayerOutput;
