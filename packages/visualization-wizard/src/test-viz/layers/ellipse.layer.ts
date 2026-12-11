import type { LayerDescriptor, VisualizationConfigRole, VisualizationCustomizeRole } from "@/types/registry";
import { LocationRole } from "./common";

// TODO: stub. Roles are best guesses until this layer's descriptor is ported; customize is not filled in yet.
export const EllipseLayerConfig: VisualizationConfigRole[] = [
    LocationRole,
];

export const EllipseLayerCustomize: VisualizationCustomizeRole[] = [];

export const EllipseLayerDescriptor: LayerDescriptor = {
    layer: 'EllipseLayer',
    config: EllipseLayerConfig,
    customize: EllipseLayerCustomize,
};
