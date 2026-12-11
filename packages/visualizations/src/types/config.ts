import type { VisualizationLayer } from './layer';

/**
 * What one config role of a layer is bound to: a stream and the properties picked from it.
 * - datastreamId: the datastream the role reads from ("ds" roles)
 * - controlstreamId: the control stream the role sends to ("cs" roles)
 * - splitCoordinates: whether lat / lon / alt are picked as separate properties
 * - properties: picked property paths, keyed by `value`, or `lat` / `lon` / `alt` when split
 */
export interface RoleBinding {
    datastreamId?: string;
    controlstreamId?: string;
    splitCoordinates: boolean;
    properties: Record<string, string | undefined>;
}

/**
 * One layer as the user configured it. Held by the wizard, given to builders,
 * and saved with the visualization so it can be edited again.
 * - id: unique within the visualization
 * - name: display name, e.g. "Curve 2"
 * - layer: the layer type
 * - roles: bindings of the config roles in use, by role ID. A role with no entry is turned off.
 * - customize: the static values, by customize role ID
 */
export interface LayerConfig {
    id: string;
    name: string;
    layer: VisualizationLayer;
    roles: Record<string, RoleBinding>;
    customize: Record<string, unknown>;
}

/**
 * One view of a visualization as the user configured it.
 * - view: the view ID
 * - customize: the view's static values (e.g. refresh rate), by customize role ID
 */
export interface ViewConfig {
    view: string;
    customize: Record<string, unknown>;
}
