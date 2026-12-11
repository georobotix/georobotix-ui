import { MapIcon } from '@lucide/vue';
import type { ViewDescriptor } from '../types';
import { PointMarkerLayerDescriptor } from '../layers/pointmarker.layer';

export const MapViewDescriptor: ViewDescriptor = {
    id: 'map',
    label: 'Map',
    description: 'Show data on a map.',
    icon: MapIcon,
    layers: [PointMarkerLayerDescriptor],
    supportsMultipleLayers: true,
};
