#!/usr/bin/env node
/**
 * Internal link checker for a built Starlight site.
 *
 *   node node_modules/starlight-gstack/scripts/check-links.mjs [dist]
 *
 * Walks the built HTML, resolves every internal href/src against the output
 * tree, and exits non-zero if any target is missing. External links are
 * counted by host and reported but never fetched — this is a build-time
 * integrity check, not a network crawl.
 *
 * Worth having committed rather than ad-hoc: the first run of this against
 * gdash found five broken relative links that had been shipping for months,
 * all of the form `[theme](./theme)` on a page served from its own directory,
 * which resolves one level too deep and fails silently.
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, dirname, normalize, sep } from "node:path";

const dist = process.argv[2] ?? "dist";

/** @param {string} dir @returns {string[]} */
function walk(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

let files;
try {
  files = walk(dist);
} catch {
  console.error(`check-links: cannot read "${dist}". Run the build first.`);
  process.exit(2);
}

const toUrl = (p) => "/" + relative(dist, p).split(sep).join("/");

const assets = new Set(files.map(toUrl));
const pages = new Set(
  files
    .filter((f) => f.endsWith(".html"))
    .map(toUrl)
    .map((u) =>
      u.endsWith("/index.html") ? u.slice(0, -"index.html".length) : u,
    ),
);

/** @param {string} p */
function exists(p) {
  const t = decodeURIComponent(p);
  return (
    assets.has(t) ||
    pages.has(t) ||
    pages.has(t + "/") ||
    assets.has(t.replace(/\/$/, "") + ".html") ||
    assets.has(t.replace(/\/$/, "") + "/index.html")
  );
}

const broken = new Map();
const hosts = new Map();
let total = 0;

for (const file of files.filter((f) => f.endsWith(".html"))) {
  const page = toUrl(file);
  const html = readFileSync(file, "utf8");
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const raw = m[1].replace(/&amp;/g, "&");
    if (/^(#|data:|mailto:|javascript:|tel:)/.test(raw)) continue;
    total++;
    if (/^https?:\/\//.test(raw)) {
      const host = new URL(raw).host;
      hosts.set(host, (hosts.get(host) ?? 0) + 1);
      continue;
    }
    const path = raw.split("#")[0].split("?")[0];
    if (!path) continue;
    const target = path.startsWith("/")
      ? path
      : normalize(join(dirname(page), path))
          .split(sep)
          .join("/");
    if (!exists(target)) {
      if (!broken.has(target)) broken.set(target, []);
      broken.get(target).push(page);
    }
  }
}

console.log(`check-links: ${total} links across ${pages.size} pages`);

if (hosts.size) {
  console.log("\nexternal hosts (not fetched):");
  for (const [h, c] of [...hosts].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${String(c).padStart(5)}  ${h}`);
  }
}

if (broken.size === 0) {
  console.log("\nno broken internal links");
  process.exit(0);
}

console.error(`\n${broken.size} BROKEN internal link(s):`);
for (const [target, sources] of [...broken].sort()) {
  console.error(`  ${target}`);
  for (const s of sources.slice(0, 3)) console.error(`      from ${s}`);
  if (sources.length > 3)
    console.error(`      … and ${sources.length - 3} more`);
}
process.exit(1);
