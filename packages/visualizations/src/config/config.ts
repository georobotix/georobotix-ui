// Helpers to create and check layer and view configs from their descriptors.
import type {
    LayerConfig,
    LayerConfigRole,
    LayerDescriptor,
    RoleBinding,
    ViewConfig,
    ViewDescriptor,
} from '../types';

/** An empty binding, for a role that was just turned on. */
export function createRoleBinding(): RoleBinding {
    return { splitCoordinates: false, properties: {} };
}

/** A new layer config: its required roles turned on, and every static value at its default. */
export function createLayerConfig(
    descriptor: LayerDescriptor,
    options: { id: string; name?: string },
): LayerConfig {
    return {
        id: options.id,
        name: options.name ?? descriptor.label,
        layer: descriptor.layer,
        roles: Object.fromEntries(
            descriptor.config.filter((role) => role.required).map((role) => [role.role, createRoleBinding()]),
        ),
        customize: Object.fromEntries(descriptor.customize.map((entry) => [entry.role, entry.default])),
    };
}

/** A new view config. Views have no customize roles yet, so it starts empty. */
export function createViewConfig(descriptor: ViewDescriptor): ViewConfig {
    return { view: descriptor.id, customize: {} };
}

/** The properties a role's binding picks: lat / lon / alt when split, else one `value`. */
export function getPropertyFields(role: LayerConfigRole, binding: RoleBinding) {
    if (role.splitCoordinates && binding.splitCoordinates) {
        return [
            { key: 'lat', label: 'Latitude', optional: false },
            { key: 'lon', label: 'Longitude', optional: false },
            { key: 'alt', label: 'Altitude', optional: true },
        ];
    }
    return [{ key: 'value', label: 'Property', optional: false }];
}

/**
 * A layer is complete when every required role is turned on, and every role that is on
 * has its stream and its required properties picked.
 */
export function isLayerComplete(config: LayerConfig, descriptor: LayerDescriptor): boolean {
    return descriptor.config.every((role) => {
        const binding = config.roles[role.role];
        if (!binding) return !role.required;
        const streamId = role.type === 'cs' ? binding.controlstreamId : binding.datastreamId;
        if (!streamId) return false;
        return getPropertyFields(role, binding).every((field) => field.optional || !!binding.properties[field.key]);
    });
}
