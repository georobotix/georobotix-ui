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
    slider: { min?: number; max?: number; step?: number; units?: string };
    checkbox: Record<string, never>;
    select: { options: { label: string; value: string | number }[]; placeholder?: string };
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
