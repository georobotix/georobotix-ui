// The control shown for each customize input ID, in the Style tab and the View step, and the props
// it is given.
import type { Component } from 'vue';
import {
  AspectRatioControl,
  CheckboxControl,
  ColorControlMini,
  IconControl,
  NumberControl,
  NumberPairControl,
  SelectControl,
  SliderControl,
  TextControl,
} from '@georobotix/vue';
import {
  iconKey,
  type CustomizeInputMap,
  type CustomizeInputType,
  type CustomizeRole,
} from '@georobotix/visualizations';
import { filterIconOptions, useWizardIcons } from '@/composables/useWizardIcons';

export const CustomizeInputComponents: Record<CustomizeInputType, Component> = {
  color: ColorControlMini,
  text: TextControl,
  number: NumberControl,
  numberPair: NumberPairControl,
  slider: SliderControl,
  checkbox: CheckboxControl,
  select: SelectControl,
  icon: IconControl,
  aspectRatio: AspectRatioControl,
};

/** What a binding needs that only the wizard has at runtime (e.g. the app's icons). */
interface InputBindingContext {
  icons: ReturnType<typeof useWizardIcons>;
}

/**
 * The props to give an input's control, for inputs whose control needs more than its descriptor's
 * `inputProps` (data from the app, functions). Inputs not listed get their `inputProps` as is.
 */
const InputBindings: {
  [K in CustomizeInputType]?: (inputProps: CustomizeInputMap[K] | undefined, ctx: InputBindingContext) => Record<string, unknown>;
} = {
  icon: (inputProps, ctx) => ({
    options: filterIconOptions(ctx.icons(), inputProps?.formats),
    valueKey: iconKey,
  }),
};

/** Call in a component's setup: returns the props to bind to an entry's control. */
export function useCustomizeInputProps() {
  const ctx: InputBindingContext = { icons: useWizardIcons() };
  return (entry: CustomizeRole): Record<string, unknown> => {
    const binding = InputBindings[entry.inputType] as
      | ((inputProps: unknown, ctx: InputBindingContext) => Record<string, unknown>)
      | undefined;
    return binding ? binding(entry.inputProps, ctx) : { ...entry.inputProps };
  };
}
