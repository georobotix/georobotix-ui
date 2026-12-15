import { ChartLineIcon } from '@lucide/vue';
import type { LayerBuildStep, LayerDescriptor, LayerConfigRole, LayerCustomizeRole, LayerRestoreStep } from "../types";
import { fieldDisplayLabel } from "../build/build";

// TODO: decide whether X and Y may come from different datastreams. The output allows it (each
// binding has its own source); MorpheusX's adapter then falls back to the record timestamp for X.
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
];

/**
 * A curve still named "Curve" or "Curve 2" (the wizard's default names) is named after its
 * Y property instead, e.g. "Altitude (m)", which is what a chart legend shows.
 */
export const buildCurveLayer: LayerBuildStep = (output, { descriptor }) => {
    const y = output.bindings.yAxis?.fields.value;
    const defaultName = new RegExp(`^${descriptor.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}( \\d+)?$`);
    if (!y || !defaultName.test(output.name)) return output;
    return { ...output, name: fieldDisplayLabel(y) };
};

/**
 * Undoes `buildCurveLayer`: a curve named after its Y property goes back to a default name
 * ("Curve", "Curve 2", ...), so it keeps following its Y property when edited.
 */
export const restoreCurveLayer: LayerRestoreStep = (output, { descriptor, uniqueName }) => {
    const y = output.bindings.yAxis?.fields.value;
    if (!y || output.name !== fieldDisplayLabel(y)) return output;
    return { ...output, name: uniqueName(descriptor.label) };
};

export const CurveLayerDescriptor: LayerDescriptor = {
    layer: 'CurveLayer',
    label: 'Curve',
    description: 'Plot values as a line on a chart.',
    icon: ChartLineIcon,
    config: CurveLayerConfig,
    customize: CurveLayerCustomize,
    build: buildCurveLayer,
    restore: restoreCurveLayer,
};
