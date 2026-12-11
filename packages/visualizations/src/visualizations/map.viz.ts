import { MapIcon } from '@lucide/vue';
import type { VisualizationDescriptor } from '../types';
import { MapViewDescriptor } from '../views/map.view';

export const MapVisualizationDescriptor: VisualizationDescriptor = {
    id: 'map',
    label: 'Map',
    description: 'Visualize data on a map.',
    icon: MapIcon,
    views: [MapViewDescriptor],
    // builder: () => import('./Builder'),
    supportsCs: false,
    requireCs: false,
};
