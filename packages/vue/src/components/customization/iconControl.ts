/** One icon offered by IconControl. */
export interface IconControlOption<V> {
  value: V;
  label: string;
  /** Image shown for the icon in the picker. */
  previewUrl?: string;
  /** Heading the icon is listed under. */
  group?: string;
}
