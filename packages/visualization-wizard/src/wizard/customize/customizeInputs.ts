// The control shown for each customize input ID, in the Style tab and the View step.
import type { Component } from 'vue';
import {
  CheckboxControl,
  ColorControlMini,
  NumberControl,
  SelectControl,
  SliderControl,
  TextControl,
} from '@georobotix/vue';
import type { CustomizeInputType } from '@georobotix/visualizations';

export const CustomizeInputComponents: Record<CustomizeInputType, Component> = {
  color: ColorControlMini,
  text: TextControl,
  number: NumberControl,
  slider: SliderControl,
  checkbox: CheckboxControl,
  select: SelectControl,
};
