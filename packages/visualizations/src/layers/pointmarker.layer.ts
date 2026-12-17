import { MapPinIcon } from '@lucide/vue';
import type { LayerBuildStep, LayerDescriptor, LayerConfigRole, LayerCustomizeRole, LayerRestoreStep } from "../types";
import { LocationRole, OrientationSplit } from "./common";

// Role and option names follow osh-js's PointMarkerLayer: a static option `X` is its property `X`,
// and a config role with the same name is its `getX` function, which replaces the option when on.
export const PointMarkerLayerConfig: LayerConfigRole[] = [
    { ...LocationRole, description: 'The geographical location of the point marker.' },
    {
        role: 'orientation',
        label: 'Orientation',
        description: 'The heading the marker points to, in degrees.',
        type: 'ds',
        required: false,
        split: OrientationSplit,
    },
    {
        role: 'markerId',
        label: 'Marker ID',
        description: 'The properties that tell markers apart, so each combination of values gets its own marker.',
        type: 'ds',
        required: false,
        multiple: true,
    },
    {
        role: 'iconColor',
        label: 'Icon Color',
        description: 'The properties the icon color is made from. Replaces the Icon Color option.',
        type: 'ds',
        required: false,
        multiple: true,
    },
    {
        role: 'label',
        label: 'Label',
        description: 'The property shown as the marker label. Replaces the Label option.',
        type: 'ds',
        required: false,
    },
];

export const PointMarkerLayerCustomize: LayerCustomizeRole[] = [
    {
        role: 'icon',
        label: 'Icon',
        description: 'The image or 3D model drawn for the marker. Leave unset for the default marker.',
        inputType: 'icon',
        inputProps: { formats: ['svg', 'png', 'glb'] },
        // Unset: the app draws its default marker.
        default: undefined,
    },
    {
        role: 'iconColor',
        label: 'Icon Color',
        description: 'Tints the icon: its colors are multiplied by this one. White leaves it unchanged.',
        inputType: 'color',
        default: '#FFFFFF',
        overrides: ['iconColor'],
    },
    {
        role: 'iconScale',
        label: 'Icon Scale',
        description: 'How much the icon or 3D model is scaled up or down.',
        inputType: 'number',
        inputProps: { min: 0.1, max: 100, step: 0.1, format: 'decimal' },
        default: 1,
    },
    {
        role: 'iconSize',
        label: 'Icon Size',
        description: 'Width and height of an image icon, in pixels. Not used by 3D models.',
        inputType: 'numberPair',
        inputProps: { min: 1, max: 512, step: 1, labels: ['W', 'H'] },
        default: [32, 32],
    },
    {
        role: 'iconAnchor',
        label: 'Icon Anchor',
        description: 'The point of an image icon placed on the location, in pixels from its top left. Not used by 3D models.',
        inputType: 'numberPair',
        inputProps: { step: 1, labels: ['X', 'Y'] },
        default: [16, 16],
    },
    {
        role: 'label',
        label: 'Label',
        description: 'Text shown with the marker. Leave empty to use the layer name.',
        inputType: 'text',
        inputProps: { placeholder: 'Layer name' },
        default: '',
        overrides: ['label'],
    },
    {
        role: 'labelColor',
        label: 'Label Color',
        description: 'The color of the label text.',
        inputType: 'color',
        default: '#000000',
    },
    {
        role: 'labelSize',
        label: 'Label Size',
        description: 'The size of the label text, in pixels.',
        inputType: 'number',
        inputProps: { min: 6, max: 72, step: 1 },
        default: 16,
    },
    {
        role: 'labelOffset',
        label: 'Label Offset',
        description: 'Where the label sits relative to the marker, in pixels.',
        inputType: 'numberPair',
        inputProps: { step: 1, labels: ['X', 'Y'] },
        default: [0, -48],
    },
];

/**
 * An empty label becomes the layer name, so the output always says what to show.
 * A label set by the `label` role is left alone (the option is not in the output then).
 */
export const buildPointMarkerLayer: LayerBuildStep = (output) => {
    if (!('label' in output.options) || output.options.label) return output;
    return { ...output, options: { ...output.options, label: output.name } };
};

/**
 * Undoes `buildPointMarkerLayer`: a label equal to the layer name goes back to empty, so it keeps
 * following the name when the layer is renamed.
 */
export const restorePointMarkerLayer: LayerRestoreStep = (output) => {
    if (output.options.label !== output.name) return output;
    return { ...output, options: { ...output.options, label: '' } };
};

export const PointMarkerLayerDescriptor: LayerDescriptor = {
    layer: 'PointMarkerLayer',
    label: 'Point Marker',
    description: 'Visualize a point marker on the map.',
    icon: MapPinIcon,
    config: PointMarkerLayerConfig,
    customize: PointMarkerLayerCustomize,
    build: buildPointMarkerLayer,
    restore: restorePointMarkerLayer,
};
