import { VideoIcon } from '@lucide/vue';
import type { LayerDescriptor, LayerConfigRole, LayerCustomizeRole } from "../types";

// TODO: stub. Roles are best guesses until this layer's descriptor is ported; customize is not filled in yet.
export const VideoLayerConfig: LayerConfigRole[] = [
    { role: 'video', label: 'Video', description: 'The datastream of video feed.', type: 'ds', required: true },
];

export const VideoLayerCustomize: LayerCustomizeRole[] = [];

export const VideoLayerDescriptor: LayerDescriptor = {
    layer: 'VideoDataLayer',
    label: 'Video',
    description: 'Play a video feed.',
    icon: VideoIcon,
    config: VideoLayerConfig,
    customize: VideoLayerCustomize,
};
