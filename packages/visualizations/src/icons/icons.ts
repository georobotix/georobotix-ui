// Helpers for `icon` option values: telling them apart, comparing them, and turning a saved value
// into a URL when the layer is drawn.
import type { IconFormat, IconValue, ResolvedIcon, ResolveIconOptions } from '../types/icon';

const ICON_FORMATS: readonly IconFormat[] = ['svg', 'png', 'glb'];

/** Whether a value is an icon this package knows how to read. False for unknown kinds. */
export function isIconValue(value: unknown): value is IconValue {
    if (typeof value !== 'object' || value === null) return false;
    const icon = value as Partial<IconValue>;
    return (
        icon.kind === 'asset' &&
        typeof icon.assetId === 'string' &&
        ICON_FORMATS.includes(icon.format as IconFormat)
    );
}

/**
 * A key that is the same for two values naming the same icon. Use it to compare icons: a restored
 * visualization holds copies, never the objects of the app's list.
 */
export function iconKey(value: IconValue): string {
    return `${value.kind}:${value.assetId}`;
}

/**
 * The URL to draw an icon from, and whether to draw it as an image or a 3D model.
 * Null when there is no icon, its kind is unknown, or the app no longer has it: the adapter then
 * draws its default marker.
 */
export async function resolveIcon(value: unknown, options: ResolveIconOptions): Promise<ResolvedIcon | null> {
    if (!isIconValue(value)) return null;
    const url = await options.resolveAsset(value.assetId, value);
    if (!url) return null;
    return { url, render: value.format === 'glb' ? 'model' : 'image', format: value.format };
}
