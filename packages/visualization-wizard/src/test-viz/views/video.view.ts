import { LucideIcons } from '@georobotix/vue';
import type { VisualizationDescriptor } from '@/types/registry';
import { VideoLayerDescriptor } from '@/test-viz/layers/video.layer';

export const VideoDescriptor: VisualizationDescriptor = {
    label: 'Video',
    id: 'video',
    icon: LucideIcons.Video,
    layers: [VideoLayerDescriptor],
    description: 'Visualize video data.',
    // formComponents: ???
    // builder: () => import('./Builder'),
    supportsMultipleLayers: false,
    supportsCs: false,
    requireCs: false,
}