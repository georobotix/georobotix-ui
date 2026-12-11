import type { LayerDescriptor, VisualizationConfigRole, VisualizationCustomizeRole } from "@/types/registry";
import { LocationRole } from "./common";

// TODO: stub. Roles are best guesses until this layer's descriptor is ported; customize is not filled in yet.
export const FrustumLayerConfig: VisualizationConfigRole[] = [
    LocationRole,
    { role: 'orientation', label: 'Orientation', description: 'The direction the frustum points.', type: 'ds', required: true },
];

export const FrustumLayerCustomize: VisualizationCustomizeRole[] = [];

export const FrustumLayerDescriptor: LayerDescriptor = {
    layer: 'FrustumLayer',
    config: FrustumLayerConfig,
    customize: FrustumLayerCustomize,
};
