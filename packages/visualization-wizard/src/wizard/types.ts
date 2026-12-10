import type { Component } from "vue";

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

/** Emits every step component declares, so the wizard can enable Next. */
export interface WizardStepEmits {
  (event: "update:valid", value: boolean): void;
}
