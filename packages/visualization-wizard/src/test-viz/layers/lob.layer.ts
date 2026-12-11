import type { LayerDescriptor, VisualizationConfigRole, VisualizationCustomizeRole } from "@/types/registry";
import { LocationRole } from "./common";

// TODO: stub. Roles are best guesses until this layer's descriptor is ported; customize is not filled in yet.
export const LobLayerConfig: VisualizationConfigRole[] = [
    LocationRole,
    { role: 'bearing', label: 'Bearing', description: 'The direction of the line of bearing.', type: 'ds', required: true },
];

export const LobLayerCustomize: VisualizationCustomizeRole[] = [];

export const LobLayerDescriptor: LayerDescriptor = {
    layer: 'LoB',
    config: LobLayerConfig,
    customize: LobLayerCustomize,
};
