import type { IconFormat } from './icon';

/**
 * Every input a customize role can use, by input ID, with the props that input accepts.
 * Apps map each ID to a component (the wizard uses the controls from @georobotix/vue).
 *
 * Another package adds its own inputs by augmenting this interface:
 *
 *   declare module '@georobotix/visualizations' {
 *     interface CustomizeInputMap {
 *       'my-input': { size?: number };
 *     }
 *   }
 */
export interface CustomizeInputMap {
    color: Record<string, never>;
    text: { placeholder?: string };
    number: {
        min?: number;
        max?: number;
        step?: number;
        format?: 'number' | 'decimal' | 'percent' | 'degrees';
    };
    /** Two numbers, e.g. a width and height. `labels`: a short name for each, e.g. ['W', 'H']. */
    numberPair: { min?: number; max?: number; step?: number; labels?: [string, string] };
    slider: { min?: number; max?: number; step?: number; units?: string };
    checkbox: Record<string, never>;
    select: { options: { label: string; value: string | number }[]; placeholder?: string };
    /** Picks an aspect ratio (width / height) from `options`. Common ratios when not given. */
    aspectRatio: { options?: { label: string; value: number }[] };
    /** Picks an icon from the list the app gives the wizard. `formats`: the formats offered (all by default). */
    icon: { formats?: IconFormat[] };
}

/** Any input ID, from this package or from a package that extends it. */
export type CustomizeInputType = Extract<keyof CustomizeInputMap, string>;

/** `inputProps` is required only for inputs that have required props (e.g. a select's options). */
type InputProps<K extends CustomizeInputType> = {} extends CustomizeInputMap[K]
    ? { inputProps?: CustomizeInputMap[K] }
    : { inputProps: CustomizeInputMap[K] };

/** An input ID together with the props that input accepts. */
export type CustomizeInput = {
    [K in CustomizeInputType]: { inputType: K } & InputProps<K>;
}[CustomizeInputType];

/**
 * Shows an option only when another option of the same layer or view has a given value.
 * - role: the other option's role
 * - equals: the value it must have, or a list of values any of which will do
 * An option whose `showWhen` option is itself hidden is hidden too.
 */
export interface CustomizeShowWhen {
    role: string;
    equals: unknown | unknown[];
}

/**
 * A STATIC value of a layer or view, set with one input in the wizard.
 * - role: the key the value is saved under
 * - label: the name of the option to display
 * - description: one sentence on what the option does, shown in its ⓘ tooltip
 * - default: the value a new layer or view starts with
 * - inputType: the input used to set it, from `CustomizeInputMap`
 * - inputProps: props for that input (min/max, step, options, etc.), typed by `inputType`
 * - showWhen: optional; shows the option only when another option has a given value
 */
export type CustomizeRole = CustomizeInput & {
    role: string;
    label: string;
    description: string;
    default: any;
    showWhen?: CustomizeShowWhen;
};
