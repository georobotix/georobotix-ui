import { VideoIcon } from '@lucide/vue';
import type { VisualizationDescriptor } from '../types';
import { VideoViewDescriptor } from '../views/video.view';

export const VideoVisualizationDescriptor: VisualizationDescriptor = {
    id: 'video',
    label: 'Video',
    description: 'Visualize video data.',
    icon: VideoIcon,
    views: [VideoViewDescriptor],
    // builder: () => import('./Builder'),
    supportsCs: false,
    requireCs: false,
};
