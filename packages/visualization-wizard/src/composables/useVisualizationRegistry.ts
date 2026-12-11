// The registry of layers, views and visualizations the wizard offers. The wizard provides it
// (from its `registry` prop) and every step reads it from here.
import { inject, provide, type InjectionKey } from 'vue';
import type { VisualizationRegistry } from '@georobotix/visualizations';

const VisualizationRegistryKey: InjectionKey<VisualizationRegistry> = Symbol('VisualizationRegistry');

export function provideVisualizationRegistry(registry: VisualizationRegistry) {
  provide(VisualizationRegistryKey, registry);
}

export function useVisualizationRegistry(): VisualizationRegistry {
  const registry = inject(VisualizationRegistryKey);
  if (!registry) throw new Error('useVisualizationRegistry() must be used inside the VisualizationWizard');
  return registry;
}
