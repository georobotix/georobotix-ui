import type { LayerDescriptor, VisualizationConfigRole, VisualizationCustomizeRole } from "@/types/registry";

// TODO: stub. Roles are best guesses until this layer's descriptor is ported; customize is not filled in yet.
export const VideoLayerConfig: VisualizationConfigRole[] = [
    { role: 'video', label: 'Video', description: 'The datastream of video feed.', type: 'ds', required: true },
];

export const VideoLayerCustomize: VisualizationCustomizeRole[] = [];

export const VideoLayerDescriptor: LayerDescriptor = {
    layer: 'VideoDataLayer',
    config: VideoLayerConfig,
    customize: VideoLayerCustomize,
};
