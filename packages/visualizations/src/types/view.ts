import type { Component } from 'vue';
import type { ViewConfig } from './config';
import type { CustomizeRole } from './customize';
import type { BuildContext, ViewOutput } from './output';
import type { LayerDescriptor } from './layer';

/** A STATIC value of a view, set in the wizard's View step. See `CustomizeRole`. */
export type ViewCustomizeRole = CustomizeRole;

/**
 * Define a view: a surface that renders layers (e.g. a map, a chart, a video player)
 * - id: Unique identifier for the view
 * - label: Human-readable name of the view
 * - description: Brief description of the view
 * - icon: Lucide icon component for the view
 * - layers: Every layer type the view is able to render. A visualization picks which of these it allows.
 * - supportsMultipleLayers: Whether the view can hold more than one layer (e.g. multiple curve layers)
 * - customize: the view's static values, set in the View step
 * - build: optional; adjusts the generic build of the view (e.g. axis labels from its layers)
 * - restore: optional; undoes what `build` adjusted, so the wizard shows what the user set
 */
export interface ViewDescriptor {
    id: string;
    label: string;
    description: string;
    icon: Component;
    layers: LayerDescriptor[];
    supportsMultipleLayers: boolean;
    customize: ViewCustomizeRole[];
    build?: ViewBuildStep;
    restore?: ViewRestoreStep;
}

/** Adjusts a view's generic build output, which already holds its built layers. */
export type ViewBuildStep = (
    output: ViewOutput,
    input: { config: ViewConfig; descriptor: ViewDescriptor; ctx: BuildContext },
) => ViewOutput;

/**
 * Undoes a view's `build` step on its output, before the generic restore turns it back into a
 * view config. E.g. an axis label that `build` filled in goes back to empty.
 */
export type ViewRestoreStep = (output: ViewOutput, input: { descriptor: ViewDescriptor }) => ViewOutput;
