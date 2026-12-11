import { LucideIcons } from '@georobotix/vue';
import type { VisualizationDescriptor } from '@/types/registry';
import { EllipseLayerDescriptor } from '@/test-viz/layers/ellipse.layer';
import { FrustumLayerDescriptor } from '@/test-viz/layers/frustum.layer';
import { LobLayerDescriptor } from '@/test-viz/layers/lob.layer';
import { PointMarkerLayerDescriptor } from '@/test-viz/layers/pointmarker.layer';
import { PolygonLayerDescriptor } from '@/test-viz/layers/polygon.layer';
import { PolylineLayerDescriptor } from '@/test-viz/layers/polyline.layer';

export const MapDescriptor: VisualizationDescriptor = {
    label: 'Map',
    id: 'map',
    icon: LucideIcons.Map,
    layers: [
        PointMarkerLayerDescriptor,
        EllipseLayerDescriptor,
        PolygonLayerDescriptor,
        PolylineLayerDescriptor,
        FrustumLayerDescriptor,
        LobLayerDescriptor,
    ],
    description: 'Visualize data on a map.',
    // formComponents: ???
    // builder: () => import('./Builder'),
    supportsMultipleLayers: true,   // Whether a visualization can have multiple layers
    supportsCs: false,
    requireCs: false,
}