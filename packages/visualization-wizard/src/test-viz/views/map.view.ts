import { LucideIcons } from '@georobotix/vue';
import type { VisualizationDescriptor } from '@/types/registry';

export const MapDescriptor: VisualizationDescriptor = {
    label: 'Map',
    id: 'map',
    icon: LucideIcons.Map,
    layers: ['PointMarkerLayer', 'EllipseLayer', 'PolygonLayer', 'PolylineLayer', 'FrustumLayer', 'LoB'],
    description: 'Visualize data on a map.',
    // formComponents: ???
    // builder: () => import('./Builder'),
    supportsMultipleLayers: true,   // Whether a visualization can have multiple layers
    supportsCs: false,
    requireCs: false,
}