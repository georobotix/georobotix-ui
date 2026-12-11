import type { VisualizationConfigRole } from "@/types/registry";

/** Location role shared by the map layers. */
export const LocationRole: VisualizationConfigRole = {
    role: 'location',
    label: 'Location',
    description: 'The geographical location of the layer.',
    type: 'ds',
    required: true,
    splitCoordinates: true,
};
