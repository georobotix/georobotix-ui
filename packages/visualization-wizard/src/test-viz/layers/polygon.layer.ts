import type { LayerDescriptor, VisualizationConfigRole, VisualizationCustomizeRole } from "@/types/registry";
import { LocationRole } from "./common";

// TODO: stub. Roles are best guesses until this layer's descriptor is ported; customize is not filled in yet.
export const PolygonLayerConfig: VisualizationConfigRole[] = [
    LocationRole,
];

export const PolygonLayerCustomize: VisualizationCustomizeRole[] = [];

export const PolygonLayerDescriptor: LayerDescriptor = {
    layer: 'PolygonLayer',
    config: PolygonLayerConfig,
    customize: PolygonLayerCustomize,
};
