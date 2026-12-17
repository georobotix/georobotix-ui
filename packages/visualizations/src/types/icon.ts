/** The file formats an icon can be. `glb` is a 3D model; the others are images. */
export type IconFormat = 'svg' | 'png' | 'glb';

/**
 * An icon the app stores (in its own library, on a server, etc.).
 * - assetId: the app's ID for the file; the app turns it into a URL when the layer is drawn
 * - format: the file's format, which decides how it is drawn (image or 3D model)
 *
 * A saved visualization keeps only this reference, never a URL, so the icon still works after
 * the app's URLs change (new host, expired signed URL, page reload).
 */
export interface AssetIcon {
    kind: 'asset';
    assetId: string;
    format: IconFormat;
}

/**
 * The value of an `icon` option. Only app-stored icons for now; built-in and inline icons will be
 * added as other kinds. Code that reads it must treat an unknown kind as a missing icon.
 */
export type IconValue = AssetIcon;

/** An icon turned into something a map can draw. */
export interface ResolvedIcon {
    url: string;
    /** `model` for 3D models (glb), `image` otherwise. */
    render: 'image' | 'model';
    format: IconFormat;
}

/** What `resolveIcon` needs from the app. */
export interface ResolveIconOptions {
    /** The URL of an app-stored icon, or undefined if the app no longer has it. */
    resolveAsset: (assetId: string, icon: AssetIcon) => string | undefined | Promise<string | undefined>;
}
