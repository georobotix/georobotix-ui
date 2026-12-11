import type { LayerDescriptor } from '@/types/registry';
import { getLayerLabel, type LayerLabel, type VisualizationLayer } from '@/types/layers';
import { CurveLayerDescriptor } from '@/test-viz/layers/curve.layer';
import { EllipseLayerDescriptor } from '@/test-viz/layers/ellipse.layer';
import { FrustumLayerDescriptor } from '@/test-viz/layers/frustum.layer';
import { LobLayerDescriptor } from '@/test-viz/layers/lob.layer';
import { PointMarkerLayerDescriptor } from '@/test-viz/layers/pointmarker.layer';
import { PolygonLayerDescriptor } from '@/test-viz/layers/polygon.layer';
import { PolylineLayerDescriptor } from '@/test-viz/layers/polyline.layer';
import { VideoLayerDescriptor } from '@/test-viz/layers/video.layer';

/**
 * Central registry of the layer types offered in the wizard's Layers step, by layer type.
 */
export const LayerRegistry: Partial<Record<VisualizationLayer, LayerDescriptor>> = {
  [PointMarkerLayerDescriptor.layer]: PointMarkerLayerDescriptor,
  [LobLayerDescriptor.layer]: LobLayerDescriptor,
  [PolylineLayerDescriptor.layer]: PolylineLayerDescriptor,
  [FrustumLayerDescriptor.layer]: FrustumLayerDescriptor,
  [EllipseLayerDescriptor.layer]: EllipseLayerDescriptor,
  [PolygonLayerDescriptor.layer]: PolygonLayerDescriptor,
  [CurveLayerDescriptor.layer]: CurveLayerDescriptor,
  [VideoLayerDescriptor.layer]: VideoLayerDescriptor,
};

/**
 * A layer type as the Layers step shows it: its descriptor's config and customize,
 * plus the label, description and icon from `VisualizationLayerLabels`.
 */
export type LayerTypeOption = LayerDescriptor & LayerLabel<VisualizationLayer>;

/** Joins a layer descriptor with its display info. */
export function toLayerTypeOption(descriptor: LayerDescriptor): LayerTypeOption {
  const info = getLayerLabel(descriptor.layer);
  if (!info) throw new Error(`No layer label registered for ${descriptor.layer}`);
  return { ...info, ...descriptor };
}

/** Every registered layer type, offered when no visualization type is selected. */
export const LayerTypeOptions: LayerTypeOption[] = Object.values(LayerRegistry).map(toLayerTypeOption);

export function getLayerTypeOption(layer: string): LayerTypeOption | undefined {
  return LayerTypeOptions.find((option) => option.layer === layer);
}
