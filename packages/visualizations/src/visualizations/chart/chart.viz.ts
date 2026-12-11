import { ChartLineIcon } from '@lucide/vue';
import type { VisualizationDescriptor } from '../../types';
import { ChartViewDescriptor } from '../../views/chart.view';

export const ChartVisualizationDescriptor: VisualizationDescriptor = {
    id: 'chart',
    label: 'Chart',
    description: 'Visualize data as a chart.',
    icon: ChartLineIcon,
    views: [ChartViewDescriptor],
    // builder: () => import('./Builder'),
    supportsCs: false,
    requireCs: false,
};
