import type { Component } from 'vue';
import type { LayerDescriptor } from './layer';

/**
 * Define a view: a surface that renders layers (e.g. a map, a chart, a video player)
 * - id: Unique identifier for the view
 * - label: Human-readable name of the view
 * - description: Brief description of the view
 * - icon: Lucide icon component for the view
 * - layers: Every layer type the view is able to render. A visualization picks which of these it allows.
 * - supportsMultipleLayers: Whether the view can hold more than one layer (e.g. multiple curve layers)
 */
export interface ViewDescriptor {
    id: string;
    label: string;
    description: string;
    icon: Component;
    layers: LayerDescriptor[];
    supportsMultipleLayers: boolean;
}
