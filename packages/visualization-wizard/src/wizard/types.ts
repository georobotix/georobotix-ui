import type { Component } from "vue";
import type { IconValue } from "@georobotix/visualizations";

/** One step of the visualization wizard. */
export interface WizardStep {
  /** Unique id, kebab-case (e.g. "select-type"). */
  id: string;
  /** Full heading shown above the step content (e.g. "Select Visualization Type"). */
  label: string;
  /** Short name shown in the stepper header (e.g. "Type"). */
  short: string;
  /**
   * Component rendered for this step. It receives `v-model:valid` and should emit
   * `update:valid` to enable the Next button. `null` shows a placeholder and counts as valid.
   */
  component: Component | null;
  /** Extra props passed to the step component. */
  props?: Record<string, unknown>;
  /** Shows "Optional" under the step name. Defaults to false. */
  optional?: boolean;
}

export type WizardMode = "create" | "edit";

/**
 * One icon the app offers in the wizard's icon picker (the wizard's `icons` prop).
 * - value: what is saved in the visualization when this icon is picked
 * - label: the name shown for it
 * - previewUrl: an image the picker can show for it (the wizard cannot look up the app's files)
 * - group: optional heading to list it under
 */
export interface IconOption {
  value: IconValue;
  label: string;
  previewUrl?: string;
  group?: string;
}

/** Emits every step component declares, so the wizard can enable Next. */
export interface WizardStepEmits {
  (event: "update:valid", value: boolean): void;
}
