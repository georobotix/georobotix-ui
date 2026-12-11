// State of a layer the user builds in the Layers step, and the helpers that create and check it.
import type { VisualizationLayer } from '@/types/layers';
import type { LayerDescriptor, VisualizationConfigRole } from '@/types/registry';
import { getLayerTypeOption } from '@/registry/LayerRegistry';

/** What the user has picked for one role of a layer. */
export interface LayerRoleState {
  enabled: boolean;
  /** Pick latitude, longitude and altitude separately instead of one property. */
  splitCoordinates: boolean;
  datastreamId?: string;
  /** Picked properties, keyed by `value`, or `lat` / `lon` / `alt` when split. */
  properties: Record<string, string | undefined>;
}

/** A layer added in the Layers step. */
export interface WizardLayer {
  id: string;
  name: string;
  layer: VisualizationLayer;
  roles: Record<string, LayerRoleState>;
  /** Static values set in the Style tab, keyed by customize role. */
  customize: Record<string, unknown>;
}

/** The property pickers a role shows. */
export function getPropertyFields(role: VisualizationConfigRole, state: LayerRoleState) {
  if (role.splitCoordinates && state.splitCoordinates) {
    return [
      { key: 'lat', label: 'Latitude', optional: false },
      { key: 'lon', label: 'Longitude', optional: false },
      { key: 'alt', label: 'Altitude', optional: true },
    ];
  }
  return [{ key: 'value', label: 'Property', optional: false }];
}

/** A layer is complete when every enabled role has a datastream and its properties. */
export function isLayerComplete(layer: WizardLayer): boolean {
  const option = getLayerTypeOption(layer.layer);
  if (!option) return false;
  return option.config.every((role) => {
    const state = layer.roles[role.role];
    if (!state?.enabled) return !role.required;
    if (!state.datastreamId) return false;
    return getPropertyFields(role, state).every((field) => field.optional || !!state.properties[field.key]);
  });
}

export function createLayerRoles(option: LayerDescriptor): Record<string, LayerRoleState> {
  return Object.fromEntries(
    option.config.map((role) => [
      role.role,
      { enabled: !!role.required, splitCoordinates: false, properties: {} },
    ]),
  );
}

/** Starts every static value at its default. */
export function createLayerCustomize(option: LayerDescriptor): Record<string, unknown> {
  return Object.fromEntries(option.customize.map((entry) => [entry.role, entry.default]));
}
