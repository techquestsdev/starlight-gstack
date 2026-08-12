import { getSite, SITES } from "./sites.js";
import {
  datasheetDark,
  datasheetLight,
  datasheetStyleOverrides,
} from "./code-theme.js";

/**
 * @typedef {object} GstackThemeOptions
 * @property {string} tool
 *   Which site this is. Must match an id in `sites.js`.
 * @property {string} [accent]
 *   Override the dark-mode accent. Rarely wanted — the point of the registry is
 *   that the four accents are picked together.
 * @property {string} [accentLight]
 *   Override the light-mode accent.
 * @property {boolean} [switcher=true]
 *   Render the cross-site switcher in the header. Off is only sensible for a
 *   site that is not part of the published family.
 * @property {string} [ogImage]
 *   Absolute or site-relative path to the Open Graph image. Defaults to
 *   `/og.png` on the site's own origin.
 */

/**
 * Shared Starlight theme for the gstack tool family.
 *
 * Supplies the Datasheet look — mono body, serif display, hairline grid, grain,
 * uppercase tracked labels — plus the header, footer and cross-site switcher.
 * Each consuming site overrides exactly one thing: which tool it is.
 *
 * The theme ships plain CSS and scoped Astro styles rather than Tailwind
 * classes, so a consumer does not have to add this package to Tailwind's
 * `@source` list (Tailwind 4 does not scan `node_modules` by default).
 *
 * @param {GstackThemeOptions} options
 * @returns {import('@astrojs/starlight/types').StarlightPlugin}
 */
export default function gstackTheme(options) {
  const { tool, accent, accentLight, switcher = true, ogImage } = options ?? {};

  if (!tool) {
    throw new Error(
      "[starlight-gstack] `tool` is required, e.g. gstackTheme({ tool: 'gdash' }).",
    );
  }

  const site = getSite(tool);
  const accentDark = accent ?? site.accent.dark;
  const accentOnLight = accentLight ?? site.accent.light;
  const ogUrl = new URL(ogImage ?? "/og.png", site.url).href;

  return {
    name: "starlight-gstack",
    hooks: {
      "config:setup"({ config, updateConfig, addIntegration, logger }) {
        // Overridden components are resolved by Starlight, so they cannot be
        // handed props. A virtual module is the supported way to get plugin
        // options into them.
        addIntegration(virtualConfigIntegration({ site, switcher }));

        if (config.components?.Header) {
          logger.warn(
            "A `components.Header` override is set. starlight-gstack supplies its own header " +
              "with the cross-site switcher; the local override wins and the switcher will not render.",
          );
        }

        updateConfig({
          // Near-monochrome syntax highlighting. Starlight's default themes
          // put six unrelated hues in every snippet, which fights the whole
          // point of a single per-site accent. See code-theme.js.
          expressiveCode:
            config.expressiveCode === false
              ? false
              : {
                  themes: [
                    datasheetDark({ accent: accentDark }),
                    datasheetLight({ accent: accentOnLight }),
                  ],
                  styleOverrides: datasheetStyleOverrides(),
                  ...(typeof config.expressiveCode === "object"
                    ? config.expressiveCode
                    : {}),
                },

          customCss: [
            "starlight-gstack/styles/fonts.css",
            "starlight-gstack/styles/tokens.css",
            "starlight-gstack/styles/layout.css",
            "starlight-gstack/styles/landing.css",
            ...(config.customCss ?? []),
          ],

          components: {
            Header: "starlight-gstack/components/Header.astro",
            Footer: "starlight-gstack/components/Footer.astro",
            ...(config.components ?? {}),
          },

          head: [
            // The accent is the only per-site token. Everything else in the
            // theme derives from it via color-mix(), so one value re-skins the
            // whole site. Injected here rather than in CSS so `sites.js` stays
            // the single source of truth.
            {
              tag: "style",
              // `:root:root` on purpose. tokens.css carries a `:root` fallback
              // accent so components still render when previewed in isolation,
              // and Starlight emits customCss *after* these head tags — with
              // equal specificity the fallback would win and every site would
              // come out in gstack's mint. Doubling the selector outranks it.
              content:
                `:root:root{--gs-accent:${accentDark};}` +
                `:root:root[data-theme='light']{--gs-accent:${accentOnLight};}`,
            },
            {
              tag: "meta",
              attrs: { property: "og:image", content: ogUrl },
            },
            {
              tag: "meta",
              attrs: {
                property: "og:image:alt",
                content: `${site.label} — ${site.tagline}`,
              },
            },
            {
              tag: "meta",
              attrs: { name: "twitter:card", content: "summary_large_image" },
            },
            ...(config.head ?? []),
          ],

          social: config.social?.length
            ? config.social
            : [
                {
                  icon: "github",
                  label: "GitHub",
                  href: `https://github.com/${site.github}`,
                },
              ],
        });
      },
    },
  };
}

export { SITES, getSite };

/**
 * Exposes the resolved theme options to the overridden Astro components as
 * `virtual:starlight-gstack/config`.
 *
 * @param {{ site: import('./sites.js').Site, switcher: boolean }} resolved
 * @returns {import('astro').AstroIntegration}
 */
function virtualConfigIntegration(resolved) {
  const virtualId = "virtual:starlight-gstack/config";
  const resolvedId = `\0${virtualId}`;
  const module =
    `export const site = ${JSON.stringify(resolved.site)};\n` +
    `export const switcher = ${JSON.stringify(resolved.switcher)};\n` +
    `export { SITES } from ${JSON.stringify("starlight-gstack/sites")};\n`;

  return {
    name: "starlight-gstack/virtual-config",
    hooks: {
      "astro:config:setup"({ updateConfig }) {
        updateConfig({
          vite: {
            plugins: [
              {
                name: "starlight-gstack/virtual-config",
                resolveId: (id) => (id === virtualId ? resolvedId : undefined),
                load: (id) => (id === resolvedId ? module : undefined),
              },
            ],
          },
        });
      },
    },
  };
}
