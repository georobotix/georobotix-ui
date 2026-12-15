import { ChartLineIcon } from '@lucide/vue';
import type { VisualizationDescriptor } from '../../types';
import { CurveLayerDescriptor } from '../../layers/curve.layer';
import { ChartViewDescriptor } from '../../views/chart.view';

export const ChartVisualizationDescriptor: VisualizationDescriptor = {
    id: 'chart',
    label: 'Chart',
    description: 'Visualize data as a chart.',
    icon: ChartLineIcon,
    views: [ChartViewDescriptor],
    // A chart is expected to have a curve, so it starts with one.
    defaultLayers: [{ layer: CurveLayerDescriptor }],
    supportsCs: false,
    requireCs: false,
};
