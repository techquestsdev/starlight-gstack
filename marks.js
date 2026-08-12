/**
 * ASCII wordmarks, one per site.
 *
 * These live in the theme rather than in each tool's repo because every site
 * renders cards for the *other* three — so gtrack needs gdash's mark, gdiff
 * needs gtrack's, and so on. Keeping them per-repo would mean three copies of
 * each.
 *
 * Two lines, box-drawing glyphs, filled via `background-clip: text` with the
 * `.gs-mark` class in styles/landing.css. The top line of each letterform is
 * one cell narrower than the bottom in places — that asymmetry is in the
 * original art and is preserved deliberately.
 *
 * NOTE: the `gstack` mark is derived, not original. G/T/A/C/K are lifted from
 * the existing gtrack letterforms; the S had to be drawn, since no existing
 * mark contains one. Worth a look before it ships anywhere prominent.
 */

/** @type {Record<string, {label: string, lines: [string, string]}>} */
export const MARKS = {
  gstack: {
    label: "GSTACK ASCII Logo",
    lines: ["▐▔▔▔▐▔▔▐▔▐▔▌▐▔▔▐▞▘", "▐▁▌ ▁▁▌ ▐ ▐▔▌▐▁▁▐▚▖"],
  },
  gdash: {
    label: "GDASH ASCII Logo",
    lines: ["▐▔▔▜▔▚▐▔▌▚▔▐ ▌", "▐▁▌▟▁▞▐▔▌▁▚▐▔▌"],
  },
  gtrack: {
    label: "GTRACK ASCII Logo",
    lines: ["▐▔▔▔▐▔▐▔▌▐▔▌▐▔▔▐▞▘", "▐▁▌ ▐ ▐▔▚▐▔▌▐▁▁▐▚▖"],
  },
  gdiff: {
    label: "GDIFF ASCII Logo",
    lines: ["▐▔▔▜▔▚ ▌▐▔▔▐▔▔", "▐▁▌▟▁▞ ▌▐▔ ▐▔ "],
  },
};

/** @param {string} id */
export function getMark(id) {
  const mark = MARKS[id];
  if (!mark) throw new Error(`[starlight-gstack] No wordmark for "${id}".`);
  return mark;
}
