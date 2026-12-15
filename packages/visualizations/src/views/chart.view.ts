import { ChartLineIcon } from '@lucide/vue';
import type { ViewBuildStep, ViewCustomizeRole, ViewDescriptor, ViewOutput, ViewRestoreStep } from '../types';
import { fieldDisplayLabel } from '../build/build';
import { CurveLayerDescriptor } from '../layers/curve.layer';

export const ChartViewCustomize: ViewCustomizeRole[] = [
    {
        role: 'xLabel',
        label: 'X Axis Label',
        description: 'Title of the x-axis',
        default: '',
        inputType: 'text',
        inputProps: { placeholder: "Defaults to the X property's label" },
    },
    {
        role: 'yLabel',
        label: 'Y Axis Label',
        description: 'Title of the y-axis',
        default: '',
        inputType: 'text',
        inputProps: { placeholder: "Defaults to the Y property's label" },
    },
    {
        role: 'yMin',
        label: 'Y Axis Min',
        description: 'Lowest value on the y-axis. Leave empty to fit the data.',
        default: null,
        inputType: 'number',
        inputProps: { min: -1000000, max: 1000000, step: 1 },
    },
    {
        role: 'yMax',
        label: 'Y Axis Max',
        description: 'Highest value on the y-axis. Leave empty to fit the data.',
        default: null,
        inputType: 'number',
        inputProps: { min: -1000000, max: 1000000, step: 1 },
    },
    {
        role: 'showLegend',
        label: 'Show Legend',
        description: 'Show the name of each curve above the chart',
        default: true,
        inputType: 'checkbox',
    },
    {
        role: 'tension',
        label: 'Line Smoothing',
        description: 'How much the curves are smoothed between points (0 = straight lines)',
        default: 0.2,
        inputType: 'slider',
        inputProps: { min: 0, max: 1, step: 0.1 },
    },
    {
        role: 'refreshRate',
        label: 'Refresh Rate (ms)',
        description: 'How often the chart redraws with new data, in milliseconds',
        default: 1000,
        inputType: 'number',
        inputProps: { min: 100, max: 10000, step: 100 },
    },
];

/** The axis labels made from the first curve's X and Y properties, e.g. "Altitude (m)". */
function defaultAxisLabels(output: ViewOutput) {
    const first = output.layers[0]?.bindings;
    const x = first?.xAxis?.fields.value;
    const y = first?.yAxis?.fields.value;
    return { xLabel: x ? fieldDisplayLabel(x) : '', yLabel: y ? fieldDisplayLabel(y) : '' };
}

/**
 * Empty axis labels are filled from the first curve's X and Y properties, e.g. "Altitude (m)".
 * The chart has one pair of axes, so the first curve's properties stand for all of them.
 */
export const buildChartView: ViewBuildStep = (output) => {
    const defaults = defaultAxisLabels(output);
    return {
        ...output,
        options: {
            ...output.options,
            xLabel: output.options.xLabel || defaults.xLabel,
            yLabel: output.options.yLabel || defaults.yLabel,
        },
    };
};

/**
 * Undoes `buildChartView`: an axis label equal to the one made from the first curve goes back to
 * empty, so it keeps following the curve's properties when edited.
 */
export const restoreChartView: ViewRestoreStep = (output) => {
    const defaults = defaultAxisLabels(output);
    const restore = (label: unknown, fallback: string) => (label === fallback ? '' : label);
    return {
        ...output,
        options: {
            ...output.options,
            xLabel: restore(output.options.xLabel, defaults.xLabel),
            yLabel: restore(output.options.yLabel, defaults.yLabel),
        },
    };
};

export const ChartViewDescriptor: ViewDescriptor = {
    id: 'chart',
    label: 'Chart',
    description: 'Plot data on a chart.',
    icon: ChartLineIcon,
    layers: [CurveLayerDescriptor],
    supportsMultipleLayers: true,
    customize: ChartViewCustomize,
    build: buildChartView,
    restore: restoreChartView,
};
