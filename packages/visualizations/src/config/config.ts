// Helpers to create and check layer and view configs from their descriptors.
import type {
    CustomizeRole,
    LayerConfig,
    LayerConfigRole,
    LayerDescriptor,
    RoleBinding,
    ViewConfig,
    ViewDescriptor,
    VisualizationDescriptor,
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

/**
 * The layer configs a new visualization starts with: one per entry of its `defaultLayers`, in order.
 * Each entry's `customize` replaces the layer's defaults. Unnamed layers get the layer's label,
 * made unique among the layers made so far ("Curve", "Curve 2", ...).
 * - newId: makes a unique layer ID
 */
export function createDefaultLayers(
    descriptor: VisualizationDescriptor,
    options: { newId: () => string },
): LayerConfig[] {
    const layers: LayerConfig[] = [];
    const uniqueName = (base: string) => {
        const names = new Set(layers.map((layer) => layer.name));
        if (!names.has(base)) return base;
        let n = 2;
        while (names.has(`${base} ${n}`)) n++;
        return `${base} ${n}`;
    };
    for (const entry of descriptor.defaultLayers ?? []) {
        const layer = createLayerConfig(entry.layer, {
            id: options.newId(),
            name: entry.name ?? uniqueName(entry.layer.label),
        });
        layer.customize = { ...layer.customize, ...entry.customize };
        layers.push(layer);
    }
    return layers;
}

/** A new view config, with every static value at its default. */
export function createViewConfig(descriptor: ViewDescriptor): ViewConfig {
    return {
        view: descriptor.id,
        customize: Object.fromEntries(descriptor.customize.map((entry) => [entry.role, entry.default])),
    };
}

/**
 * Whether an option is shown, given the current values: true unless its `showWhen` option
 * has another value or is itself hidden. A builder can skip the values of hidden options.
 */
export function isCustomizeVisible(
    entry: CustomizeRole,
    entries: CustomizeRole[],
    values: Record<string, unknown>,
    seen = new Set<string>(),
): boolean {
    const rule = entry.showWhen;
    if (!rule) return true;
    // A showWhen loop would never end, so an option in one is hidden.
    if (seen.has(entry.role)) return false;
    seen.add(entry.role);

    const allowed = Array.isArray(rule.equals) ? rule.equals : [rule.equals];
    if (!allowed.includes(values[rule.role])) return false;
    const parent = entries.find((other) => other.role === rule.role);
    return !parent || isCustomizeVisible(parent, entries, values, seen);
}

/**
 * The key of a role's n-th property (from 0), for a role that takes several: `value`, `value2`,
 * `value3`, ... The first is `value`, so a role with one property looks the same either way.
 */
export function multiplePropertyKey(index: number): string {
    return index === 0 ? 'value' : `value${index + 1}`;
}

/** The properties picked for a role that takes several, in the order they were picked. */
export function getMultipleProperties(binding: RoleBinding): string[] {
    const paths: string[] = [];
    for (let i = 0; binding.properties[multiplePropertyKey(i)]; i++) paths.push(binding.properties[multiplePropertyKey(i)]!);
    return paths;
}

/** Replaces the properties of a role that takes several with `paths`, in that order. */
export function setMultipleProperties(binding: RoleBinding, paths: string[]): void {
    binding.properties = Object.fromEntries(paths.map((path, i) => [multiplePropertyKey(i), path]));
}

/**
 * The properties a role's binding picks:
 * - lat / lon / alt when its coordinates are split
 * - for a role that takes several: one field per picked property (`value`, `value2`, ...), at
 *   least `value`, which is the only required one
 * - else one `value`
 */
export function getPropertyFields(role: LayerConfigRole, binding: RoleBinding) {
    if (role.splitCoordinates && binding.splitCoordinates) {
        return [
            { key: 'lat', label: 'Latitude', optional: false },
            { key: 'lon', label: 'Longitude', optional: false },
            { key: 'alt', label: 'Altitude', optional: true },
        ];
    }
    if (role.multiple) {
        const count = Math.max(1, getMultipleProperties(binding).length);
        return Array.from({ length: count }, (_, i) => ({
            key: multiplePropertyKey(i),
            label: i === 0 ? 'Property' : `Property ${i + 1}`,
            optional: i > 0,
        }));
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
