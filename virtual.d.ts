declare module "virtual:starlight-gstack/config" {
  export interface Site {
    id: string;
    glyph: string;
    label: string;
    url: string;
    github: string;
    tagline: string;
    accent: { dark: string; light: string };
  }

  /** The site this build belongs to, resolved from the plugin's `tool` option. */
  export const site: Site;

  /** Whether to render the cross-site switcher in the header. */
  export const switcher: boolean;

  /** Every site in the family, in switcher order. */
  export const SITES: Site[];
}
