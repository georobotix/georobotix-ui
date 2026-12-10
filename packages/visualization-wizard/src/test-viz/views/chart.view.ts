import { LucideIcons } from '@georobotix/vue';
import type { VisualizationDescriptor } from '@/types/registry';

export const ChartDescriptor: VisualizationDescriptor = {
    label: 'Chart',
    id: 'chart',
    icon: LucideIcons.ChartLine,
    layers: ['CurveLayer'],
    description: 'Visualize data as a chart.',
    // formComponents: ???
    // builder: () => import('./Builder'),
    supportsMultipleLayers: true,   // Whether a visualization can have multiple layers
    supportsCs: false,
    requireCs: false,
}