import { MapIcon } from '@lucide/vue';
import type { ViewCustomizeRole, ViewDescriptor } from '../types';
import { PointMarkerLayerDescriptor } from '../layers/pointmarker.layer';

export const MapViewCustomize: ViewCustomizeRole[] = [
    {
        role: 'baseMap',
        label: 'Base Map',
        description: 'The map library the layers are drawn on',
        default: 'cesium',
        inputType: 'select',
        inputProps: { options: [{ label: 'Cesium', value: 'cesium' }] },
    },
];

export const MapViewDescriptor: ViewDescriptor = {
    id: 'map',
    label: 'Map',
    description: 'Show data on a map.',
    icon: MapIcon,
    layers: [PointMarkerLayerDescriptor],
    supportsMultipleLayers: true,
    customize: MapViewCustomize,
};
