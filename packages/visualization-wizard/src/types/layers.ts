// OSH layer types, used to filter visualization types in the wizard. Ported from MorpheusX.
import type { Component } from 'vue';
import { LucideIcons } from '@georobotix/vue';

export type OSHLayer =
  | 'AudioDataLayer'
  | 'BinaryDataLayer'
  | 'CoPlanarPolygonLayer'
  | 'CurveLayer'
  | 'DataLayer'
  | 'EllipseLayer'
  | 'FrustumLayer'
  | 'ImageDrapingLayer'
  | 'LoB'
  | 'PointMarkerLayer'
  | 'PolygonLayer'
  | 'PolylineLayer'
  | 'VideoDataLayer';

/** Display info for one layer type. */
export interface LayerLabel<T extends string = string> {
  layer: T;
  label: string;
  /** One sentence on what the layer shows. */
  description: string;
  /** Lucide icon component shown next to the layer. */
  icon: Component;
}

export const OSHLayerLabels: LayerLabel<OSHLayer>[] = [
  { layer: 'AudioDataLayer', label: 'Audio', description: 'Play an audio stream.', icon: LucideIcons.AudioLines },
  { layer: 'BinaryDataLayer', label: 'Binary', description: 'Display raw binary data from a datastream.', icon: LucideIcons.Binary },
  { layer: 'CoPlanarPolygonLayer', label: 'Coplanar Polygon', description: 'Visualize a flat polygon on a plane in 3D space.', icon: LucideIcons.SquareDashed },
  { layer: 'CurveLayer', label: 'Curve', description: 'Plot values as a line on a chart.', icon: LucideIcons.ChartLine },
  { layer: 'DataLayer', label: 'Data', description: 'Display data values from a datastream.', icon: LucideIcons.Database },
  { layer: 'EllipseLayer', label: 'Ellipse', description: 'Visualize an ellipse on the map.', icon: LucideIcons.Ellipse },
  { layer: 'FrustumLayer', label: 'Frustum', description: 'Visualize a frustum on the map.', icon: LucideIcons.Pyramid },
  { layer: 'ImageDrapingLayer', label: 'Image Draping', description: 'Drape a camera image onto the terrain.', icon: LucideIcons.Image },
  { layer: 'LoB', label: 'Line of Bearing', description: 'Visualize a point marker with a line indicating the line of bearing (LOB).', icon: LucideIcons.Compass },
  { layer: 'PointMarkerLayer', label: 'Point Marker', description: 'Visualize a point marker on the map.', icon: LucideIcons.MapPin },
  { layer: 'PolygonLayer', label: 'Polygon', description: 'Visualize a polygon on the map.', icon: LucideIcons.Pentagon },
  { layer: 'PolylineLayer', label: 'Polyline', description: 'Visualize a polyline on the map.', icon: LucideIcons.Spline },
  { layer: 'VideoDataLayer', label: 'Video', description: 'Play a video feed.', icon: LucideIcons.Video },
];

/**
 * Layer types that are not osh-js layers (e.g. a table or a custom component).
 * Add new non-OSH layer ids to this union and to `CustomLayerLabels`.
 */
export type CustomLayer = never;

export const CustomLayerLabels: LayerLabel<CustomLayer>[] = [];

/** Any layer a visualization can use, OSH or not. */
export type VisualizationLayer = OSHLayer | CustomLayer;

/** Every layer type with its display info: the OSH layers followed by the non-OSH ones. */
export const VisualizationLayerLabels: Array<LayerLabel<VisualizationLayer> & { source: 'osh' | 'custom' }> = [
  ...OSHLayerLabels.map((entry) => ({ ...entry, source: 'osh' as const })),
  ...CustomLayerLabels.map((entry) => ({ ...entry, source: 'custom' as const })),
];

export function getLayerLabel(layer: VisualizationLayer): LayerLabel<VisualizationLayer> | undefined {
  return VisualizationLayerLabels.find((entry) => entry.layer === layer);
}
