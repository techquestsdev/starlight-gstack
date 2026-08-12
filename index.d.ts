export interface Site {
  id: string;
  glyph: string;
  label: string;
  url: string;
  github: string;
  tagline: string;
  accent: { dark: string; light: string };
}

export interface GstackThemeOptions {
  /** Which site this is. Must match an id in `sites.js`. */
  tool: string;
  /** Override the dark-mode accent. */
  accent?: string;
  /** Override the light-mode accent. */
  accentLight?: string;
  /** Render the cross-site switcher in the header. Defaults to `true`. */
  switcher?: boolean;
  /** Open Graph image, resolved against the site origin. Defaults to `/og.png`. */
  ogImage?: string;
}

/**
 * The plugin shape is described structurally rather than imported from
 * `@astrojs/starlight/types` on purpose.
 *
 * A peer dependency resolved from inside this package is a *different* copy
 * from the one the consuming site resolves, and TypeScript treats two copies of
 * the same interface as unrelated types — so importing it makes every consumer
 * fail type-checking with an unreadable "two different types with this name
 * exist" error. Starlight validates plugins with zod at runtime anyway, so
 * nothing is lost by describing the contract here.
 */
export interface GstackStarlightPlugin {
  name: string;
  hooks: {
    /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
    "config:setup": (options: any) => void;
  };
}

export default function gstackTheme(options: GstackThemeOptions): GstackStarlightPlugin;

export declare const SITES: Site[];
export declare function getSite(id: string): Site;
