import type { LayerDescriptor, VisualizationConfigRole, VisualizationCustomizeRole } from "@/types/registry";
import { LocationRole } from "./common";

// TODO: stub. Roles come from MorpheusX's point marker descriptor; customize is not filled in yet.
export const PointMarkerLayerConfig: VisualizationConfigRole[] = [
    { ...LocationRole, description: 'The geographical location of the point marker.' },
    { role: 'orientation', label: 'Orientation', description: 'The heading direction of the point marker.', type: 'ds', required: false },
    { role: 'markerId', label: 'Marker ID', description: 'Select the properties to distinguish multiple point markers.', type: 'ds', required: false },
    { role: 'milSymbol', label: 'Military Symbology Icon', description: 'Select a property to apply a milsymbol icon for the point marker.', type: 'ds', required: false },
    { role: 'iconColor', label: 'Icon Color', description: 'Icon color will be generated dynamically based on the selected properties.', type: 'ds', required: false },
    { role: 'iconLabel', label: 'Icon Label', description: 'Select a property to display as the point marker label.', type: 'ds', required: false },
];

export const PointMarkerLayerCustomize: VisualizationCustomizeRole[] = [];

export const PointMarkerLayerDescriptor: LayerDescriptor = {
    layer: 'PointMarkerLayer',
    config: PointMarkerLayerConfig,
    customize: PointMarkerLayerCustomize,
};
