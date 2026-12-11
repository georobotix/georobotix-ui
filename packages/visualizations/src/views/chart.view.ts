import { ChartLineIcon } from '@lucide/vue';
import type { ViewDescriptor } from '../types';
import { CurveLayerDescriptor } from '../layers/curve.layer';

export const ChartViewDescriptor: ViewDescriptor = {
    id: 'chart',
    label: 'Chart',
    description: 'Plot data on a chart.',
    icon: ChartLineIcon,
    layers: [CurveLayerDescriptor],
    supportsMultipleLayers: true,
};
