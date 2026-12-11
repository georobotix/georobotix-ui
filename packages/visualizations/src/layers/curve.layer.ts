import { ChartLineIcon } from '@lucide/vue';
import type { LayerDescriptor, LayerConfigRole, LayerCustomizeRole } from "../types";

export const CurveLayerConfig: LayerConfigRole[] = [
    {
        role: 'xAxis',
        label: 'X Axis',
        description: 'Select the property to define the x-axis of the chart (e.g. time)',
        type: 'ds',
        required: true,
    },
    {
        role: 'yAxis',
        label: 'Y Axis',
        description: 'Select the property to plot on the y-axis.',
        type: 'ds',
        required: true,
    },
];

export const CurveLayerCustomize: LayerCustomizeRole[] = [
    {
        role: 'lineColor',
        label: 'Line Color',
        description: 'Set the color of the curve layer line',
        default: '#FF0000',
        inputType: 'color',
        // overrides: []
    },
    {
        role: 'backgroundColor',
        label: 'Background Color',
        description: 'Set the color of the area under the curve when fill is on',
        default: '#FF000000',
        inputType: 'color',
        // overrides: []
    },
    {
        role: 'fill',
        label: 'Fill',
        description: 'Fill the area under the curve with the background color',
        default: true,
        inputType: 'checkbox',
        // overrides: []
    },
    {
        role: 'stroke',
        label: 'Line Width',
        description: 'Width of the curve layer line, in pixels',
        default: 2,
        inputType: 'number',
        inputProps: { min: 1, max: 10, step: 1 },
        // overrides: []
    },
    {
        role: 'maxValues',
        label: 'Max Values',
        description: 'Maximum number of points kept on the curve',
        default: 1000,
        inputType: 'number',
        inputProps: { min: 10, max: 10000, step: 10 },
        // overrides: []
    },
    {
        role: 'xLabel',
        label: 'X Axis Label',
        description: 'Label shown for the x-axis (defaults to the X property label and unit)',
        default: '',
        inputType: 'text',
        inputProps: { placeholder: "Defaults to the X property's label" },
        // overrides: []
    },
    {
        role: 'yLabel',
        label: 'Y Axis Label',
        description: 'Label shown for the y-axis (defaults to the Y property label and unit)',
        default: '',
        inputType: 'text',
        inputProps: { placeholder: "Defaults to the Y property's label" },
        // overrides: []
    },
];

export const CurveLayerDescriptor: LayerDescriptor = {
    layer: 'CurveLayer',
    label: 'Curve',
    description: 'Plot values as a line on a chart.',
    icon: ChartLineIcon,
    config: CurveLayerConfig,
    customize: CurveLayerCustomize,
};
