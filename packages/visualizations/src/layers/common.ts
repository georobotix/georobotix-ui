import type { LayerConfigRole } from "../types";

/** Location role shared by the map layers. */
export const LocationRole: LayerConfigRole = {
    role: 'location',
    label: 'Location',
    description: 'The geographical location of the layer.',
    type: 'ds',
    required: true,
    splitCoordinates: true,
};
