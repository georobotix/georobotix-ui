// The icons the app offers in the icon picker. The wizard provides them (from its `icons` prop) and
// the icon inputs read them from here. Empty when the app gives none.
import { inject, provide, type InjectionKey } from 'vue';
import type { IconFormat } from '@georobotix/visualizations';
import type { IconOption } from '@/wizard/types';

const WizardIconsKey: InjectionKey<() => IconOption[]> = Symbol('WizardIcons');

/** `icons` is a getter, so a change to the app's list reaches the picker. */
export function provideWizardIcons(icons: () => IconOption[]) {
  provide(WizardIconsKey, icons);
}

export function useWizardIcons(): () => IconOption[] {
  return inject(WizardIconsKey, () => []);
}

/** The options of `options` in one of `formats`. All of them when `formats` is not given. */
export function filterIconOptions(options: readonly IconOption[], formats?: readonly IconFormat[]): IconOption[] {
  if (!formats) return [...options];
  return options.filter((option) => formats.includes(option.value.format));
}
