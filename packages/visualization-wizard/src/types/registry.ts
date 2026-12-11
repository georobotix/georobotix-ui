import type { Component } from 'vue';
import type { VisualizationLayer } from '@/types/layers';

/**
 * Define a "role" (e.g. location, bearing, etc.) for configuration
 * - role: the role name used in vizwiz
 * - label: the name of the role to display
 * - description: a short 1 sentence description of the role and its purpose in relation to the viz type
 * - type: Either "ds" or "cs" of whether to render a datasource or controlstream picker
 * - required?: whether the role is required, making it selected/checked by default
 * - showPropertySelector?: optional flag of whether the role asks to select properties (e.g. mission builder does not show property selector for any roles)
 * - multiple?: optional flag of whether the role can have multiple properties selected in ds/cs picker (e.g. Y-Axis role can have multiple properties)
 * - splitCoordinates?: optional flag that offers the "Use separate Lat / Lon / Alt fields" switch (e.g. location)
 */
export interface VisualizationConfigRole {
    role: string;
    label: string;
    description: string;
    type: 'ds' | 'cs';
    required: boolean;
    showPropertySelector?: boolean; // Default: TRUE
    multiple?: boolean; // Default: FALSE
    splitCoordinates?: boolean; // Default: FALSE
}

export interface VisualizationCustomizeRole {
    role: string;
    label: string;
    description: string;
    default: any;   // Default value for the role
    inputType: any; // The input component to use for it
    // inputProps?: any;   // Props associated with input component (min/max, step, etc.)
    overrides?: string[] // Array of config role IDs that, if selected, override this customization
}

/**
 * Define everything a layer type needs in the wizard's Layers step
 * - layer: the layer type; its label, description and icon come from `VisualizationLayerLabels`
 * - config: the dynamic roles, mapped to a datastream property in the Config tab
 * - customize: the static values, set in the Style tab
 */
export interface LayerDescriptor {
    layer: VisualizationLayer;
    config: VisualizationConfigRole[];
    customize: VisualizationCustomizeRole[];
}

/**
 * Define the structure of a visualization builder module
 * File must include a default export: build() => void;
 */
export type VisualizationBuilderModule = () => void;

/**
 * Define the structure of a visualization descriptor
 * - label: Human-readable name of the visualization
 * - id: Unique identifier for the visualization
 * - icon: Lucide icon component shown on the visualization's card in the wizard
 * - layers: Descriptors of the layer types that the visualization supports
 * - description: Brief description of the visualization
 * - supportsMultipleLayers: Whether a visualization can have multiple layers of the allowed layer types (e.g., multiple curve layers)
 * - supportsCs: Whether a visualization supports control streams
 * - requireCs: Whether a visualization requires control streams
 */
export interface VisualizationDescriptor {
    label: string;
    id: string;
    icon: Component;
    layers: LayerDescriptor[];
    description: string;
    supportsMultipleLayers: boolean;
    supportsCs: boolean;
    requireCs: boolean;
}