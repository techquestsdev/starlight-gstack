/**
 * Build-time GitHub lookups for the hero chrome (star count, latest release).
 *
 * Both return `null` on any failure rather than a placeholder. The versions
 * these replaced fell back to a hardcoded 8700 stars and "v4.0.0" — inherited
 * from the upstream project this was forked from — which meant an unreachable
 * API silently rendered a number that was simply untrue. A missing chip is
 * honest; a fabricated one is not. Callers render nothing when they get null.
 *
 * `GH_TOKEN` lifts the rate limit and is required for private repos. Without
 * it these quietly return null and the chips disappear, which is the intended
 * degradation for a local build.
 */

const token = import.meta.env?.GH_TOKEN;

/** @param {string} path */
async function gh(path) {
  try {
    const res = await fetch(`https://api.github.com/${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * @param {string} repo `owner/name`
 * @returns {Promise<number|null>}
 */
export async function getStars(repo) {
  const data = await gh(`repos/${repo}`);
  return typeof data?.stargazers_count === "number"
    ? data.stargazers_count
    : null;
}

/**
 * @param {string} repo `owner/name`
 * @returns {Promise<string|null>} e.g. "v4.1.0"
 */
export async function getLatestVersion(repo) {
  const data = await gh(`repos/${repo}/releases/latest`);
  return typeof data?.tag_name === "string" ? data.tag_name : null;
}

/** @param {number} n */
export function compactCount(n) {
  return Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumSignificantDigits: 2,
  })
    .format(n)
    .toLowerCase();
}
