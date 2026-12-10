import content from "./content.json";

// Single source of truth for site-wide figures. Change `stats` in content.json and every
// mention (legacy markup via {{placeholders}}, and components via props) follows.
export const stats = content.stats;
export const { portalCount } = stats;

export function fillStats(text) {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key) => (key in stats ? String(stats[key]) : match));
}
