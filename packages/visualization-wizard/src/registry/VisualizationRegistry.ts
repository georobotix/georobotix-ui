import type { VisualizationDescriptor } from '@/types/registry';
import { ChartDescriptor } from '@/test-viz/views/chart.view';
import { MapDescriptor } from '@/test-viz/views/map.view';
import { VideoDescriptor } from '@/test-viz/views/video.view';

/**
 * Central registry of the visualization types offered in the wizard's Type step, by id.
 */
export const VisualizationRegistry: Record<string, VisualizationDescriptor> = {
  [ChartDescriptor.id]: ChartDescriptor,
  [MapDescriptor.id]: MapDescriptor,
  [VideoDescriptor.id]: VideoDescriptor,
};

export type VisualizationType = keyof typeof VisualizationRegistry;
