import type { Component } from 'vue';
import type { LayerDescriptor } from './layer';
import type { ViewDescriptor } from './view';

/**
 * Define the structure of a visualization builder module
 * File must include a default export: build() => void;
 */
export type VisualizationBuilderModule = () => void;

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
 * - supportsCs: Whether a visualization supports control streams
 * - requireCs: Whether a visualization requires control streams
 */
export interface VisualizationDescriptor {
    id: string;
    label: string;
    description: string;
    icon: Component;
    views: ViewDescriptor[];
    layers?: LayerDescriptor[];
    supportsCs: boolean;
    requireCs: boolean;
}
