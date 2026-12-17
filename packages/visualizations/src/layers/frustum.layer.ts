import { PyramidIcon } from '@lucide/vue';
import type { LayerConfigRole, LayerCustomizeRole, LayerDescriptor } from "../types";
import { LocationRole, OrientationSplit, SensorOrientationSplit } from "./common";

// Role and option names follow osh-js's FrustumLayer: a static option `X` is its property `X`,
// and a config role with the same name is its `getX` function, which replaces the option when on.
// Positions are lon/lat/alt and orientations are angles in degrees (osh-js's default position mode).
export const FrustumLayerConfig: LayerConfigRole[] = [
    {
        ...LocationRole,
        role: 'origin',
        label: 'Origin',
        description: 'The location of the sensor, where the frustum starts.',
    },
    {
        role: 'platformOrientation',
        label: 'Platform Orientation',
        description: 'The heading, pitch and roll of the platform the sensor is on, in degrees.',
        type: 'ds',
        required: false,
        split: OrientationSplit,
    },
    {
        role: 'sensorOrientation',
        label: 'Sensor Orientation',
        description: 'The yaw, pitch and roll of the sensor on its platform, in degrees. Straight ahead when off.',
        type: 'ds',
        required: false,
        split: SensorOrientationSplit,
    },
    {
        role: 'fov',
        label: 'Field of View',
        description: 'The property the field of view comes from, e.g. a camera zoom. Replaces the Field of View option.',
        type: 'ds',
        required: false,
    },
    {
        role: 'range',
        label: 'Range',
        description: 'The property the range comes from. Replaces the Range option.',
        type: 'ds',
        required: false,
    },
];

export const FrustumLayerCustomize: LayerCustomizeRole[] = [
    {
        role: 'fov',
        label: 'Field of View',
        description: 'The vertical angle the sensor sees, in degrees.',
        inputType: 'number',
        inputProps: { min: 1, max: 179, step: 1, format: 'degrees' },
        default: 60,
        overrides: ['fov'],
    },
    {
        role: 'range',
        label: 'Range',
        description: 'How far the frustum reaches from its origin, in meters.',
        inputType: 'number',
        inputProps: { min: 1, max: 100000, step: 1 },
        default: 100,
        overrides: ['range'],
    },
    {
        role: 'aspectRatio',
        label: 'Aspect Ratio',
        description: "The sensor's width divided by its height.",
        inputType: 'aspectRatio',
        inputProps: {
            options: [
                { label: '1:1', value: 1 },
                { label: '4:3', value: 4 / 3 },
                { label: '3:2', value: 3 / 2 },
                { label: '16:10', value: 16 / 10 },
                { label: '16:9', value: 16 / 9 },
                { label: '21:9', value: 21 / 9 },
            ],
        },
        default: 16 / 9,
    },
    {
        role: 'color',
        label: 'Color',
        description: 'The fill color of the frustum.',
        inputType: 'color',
        default: '#FF0000',
    },
    {
        role: 'borderColor',
        label: 'Border Color',
        description: 'The color of the frustum outline.',
        inputType: 'color',
        default: '#FFFFFF',
    },
    {
        role: 'opacity',
        label: 'Opacity',
        description: 'How opaque the fill is, from 0 (clear) to 1 (solid).',
        inputType: 'slider',
        inputProps: { min: 0, max: 1, step: 0.05 },
        default: 0.5,
    },
];

export const FrustumLayerDescriptor: LayerDescriptor = {
    layer: 'FrustumLayer',
    label: 'Frustum',
    description: 'Show what a sensor sees as a 3D pyramid on the map.',
    icon: PyramidIcon,
    config: FrustumLayerConfig,
    customize: FrustumLayerCustomize,
};
