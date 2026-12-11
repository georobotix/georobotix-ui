import { VideoIcon } from '@lucide/vue';
import type { ViewDescriptor } from '../types';
import { VideoLayerDescriptor } from '../layers/video.layer';

export const VideoViewDescriptor: ViewDescriptor = {
    id: 'video',
    label: 'Video',
    description: 'Play a video feed.',
    icon: VideoIcon,
    layers: [VideoLayerDescriptor],
    supportsMultipleLayers: false,
};
