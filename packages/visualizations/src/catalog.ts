import type { VisualizationCatalog } from './types';
import { CurveLayerDescriptor } from './layers/curve.layer';
import { FrustumLayerDescriptor } from './layers/frustum.layer';
import { PointMarkerLayerDescriptor } from './layers/pointmarker.layer';
import { VideoLayerDescriptor } from './layers/video.layer';
import { ChartViewDescriptor } from './views/chart.view';
import { MapViewDescriptor } from './views/map.view';
import { VideoViewDescriptor } from './views/video.view';
import { ChartVisualizationDescriptor } from './visualizations/chart/chart.viz';
import { MapVisualizationDescriptor } from './visualizations/map.viz';
import { VideoVisualizationDescriptor } from './visualizations/video.viz';

/** Every public layer, view and visualization. Add new ones here to register them. */
export const oshCatalog: VisualizationCatalog = {
    id: 'osh',
    layers: [
        CurveLayerDescriptor,
        FrustumLayerDescriptor,
        PointMarkerLayerDescriptor,
        VideoLayerDescriptor,
    ],
    views: [
        ChartViewDescriptor,
        MapViewDescriptor,
        VideoViewDescriptor,
    ],
    visualizations: [
        ChartVisualizationDescriptor,
        MapVisualizationDescriptor,
        VideoVisualizationDescriptor,
    ],
};
