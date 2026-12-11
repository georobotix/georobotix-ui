import type { LayerDescriptor, VisualizationConfigRole, VisualizationCustomizeRole } from "@/types/registry";
import { LocationRole } from "./common";

// TODO: stub. Roles are best guesses until this layer's descriptor is ported; customize is not filled in yet.
export const PolylineLayerConfig: VisualizationConfigRole[] = [
    LocationRole,
];

export const PolylineLayerCustomize: VisualizationCustomizeRole[] = [];

export const PolylineLayerDescriptor: LayerDescriptor = {
    layer: 'PolylineLayer',
    config: PolylineLayerConfig,
    customize: PolylineLayerCustomize,
};
