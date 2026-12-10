import type { Component } from 'vue';

/**
 * Define a "role" (e.g. location, bearing, etc.) for configuration
 * - role: the role name used in vizwiz
 * - label: the name of the role to display
 * - description: a short 1 sentence description of the role and its purpose in relation to the viz type
 * - type: Either "ds" or "cs" of whether to render a datasource or controlstream picker
 * - required?: whether the role is required, making it selected/checked by default
 * - showPropertySelector?: optional flag of whether the role asks to select properties (e.g. mission builder does not show property selector for any roles)
 * - multiple?: optional flag of whether the role can have multiple properties selected in ds/cs picker (e.g. Y-Axis role can have multiple properties)
 */
export interface VisualizationConfigRole {
    role: string;
    label: string;
    description: string;
    type: 'ds' | 'cs';
    required?: boolean; // Default: FALSE
    showPropertySelector?: boolean; // Default: TRUE
    multiple?: boolean; // Default: FALSE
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
 * - layers: Array of layer types that the visualization supports
 * - description: Brief description of the visualization
 * - supportsMultipleLayers: Whether a visualization can have multiple layers of the allowed layer types (e.g., multiple curve layers)
 * - supportsCs: Whether a visualization supports control streams
 * - requireCs: Whether a visualization requires control streams
 */
export interface VisualizationDescriptor {
    label: string;
    id: string;
    icon: Component;
    layers: string[];
    description: string;
    supportsMultipleLayers: boolean;
    supportsCs: boolean;
    requireCs: boolean;
}