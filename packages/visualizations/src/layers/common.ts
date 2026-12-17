import type { LayerConfigRole, RoleSplit } from "../types";

/** A location picked as separate latitude, longitude and (optional) altitude properties. */
export const LocationSplit: RoleSplit = {
    label: 'Use separate Lat / Lon / Alt fields',
    fields: [
        { key: 'lat', label: 'Latitude' },
        { key: 'lon', label: 'Longitude' },
        { key: 'alt', label: 'Altitude', optional: true },
    ],
};

/** An orientation picked as separate heading, pitch and roll properties (pitch and roll optional). */
export const OrientationSplit: RoleSplit = {
    label: 'Use separate Heading / Pitch / Roll fields',
    fields: [
        { key: 'heading', label: 'Heading' },
        { key: 'pitch', label: 'Pitch', optional: true },
        { key: 'roll', label: 'Roll', optional: true },
    ],
};

/** A sensor orientation picked as separate yaw, pitch and roll properties (pitch and roll optional). */
export const SensorOrientationSplit: RoleSplit = {
    label: 'Use separate Yaw / Pitch / Roll fields',
    fields: [
        { key: 'yaw', label: 'Yaw' },
        { key: 'pitch', label: 'Pitch', optional: true },
        { key: 'roll', label: 'Roll', optional: true },
    ],
};

/** Location role shared by the map layers. */
export const LocationRole: LayerConfigRole = {
    role: 'location',
    label: 'Location',
    description: 'The geographical location of the layer.',
    type: 'ds',
    required: true,
    split: LocationSplit,
};
