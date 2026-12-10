import { LucideIcons } from '@georobotix/vue';
import type { VisualizationDescriptor } from '@/types/registry';

export const VideoDescriptor: VisualizationDescriptor = {
    label: 'Video',
    id: 'video',
    icon: LucideIcons.Video,
    layers: ['VideoDataLayer'],
    description: 'Visualize video data.',
    // formComponents: ???
    // builder: () => import('./Builder'),
    supportsMultipleLayers: false,
    supportsCs: false,
    requireCs: false,
}