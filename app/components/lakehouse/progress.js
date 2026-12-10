// Server-only: reads the build-time snapshot (scripts/fetch-lakehouse.mjs) and merges it with
// the bundled defaults. Status comes only from progress.json or the defaults, never from
// folder or file names in the repo.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import DEFAULTS from "./defaults.json";

export const STATUSES = ["implemented", "tested", "in_progress", "planned", "not_implemented"];
export const STATUS_LABEL = { implemented: "Implemented", tested: "Tested", in_progress: "In progress", planned: "Planned", not_implemented: "Not implemented" };
const SUMMARY_WORD = { implemented: "complete", tested: "tested", in_progress: "in progress", planned: "planned", not_implemented: "not started" };
export const LAYERS = ["bronze", "silver", "gold"];

const valid = (status) => (STATUSES.includes(status) ? status : null);

function readSnapshot() {
  try {
    return JSON.parse(readFileSync(join(process.cwd(), ".generated", "lakehouse.json"), "utf8"));
  } catch {
    return { progress: null, lastCommit: null, commits: [], docs: [], buildLogMarkdown: null };
  }
}

// Entries start with a "## " heading that contains a date; newest three are returned.
function parseBuildLog(markdown) {
  if (!markdown) return [];
  return markdown
    .split(/^## /m)
    .slice(1)
    .map((block) => {
      const [heading, ...rest] = block.split("\n");
      const date = heading.match(/\d{4}-\d{2}-\d{2}/)?.[0];
      if (!date) return null;
      const text = rest.join("\n")
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/^#+\s.*$/gm, " ")
        .replace(/[*_`>|-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      return { date, title: heading.replace(/#+/g, "").trim(), excerpt: text.length > 260 ? `${text.slice(0, 257).trimEnd()}…` : text };
    })
    .filter(Boolean)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
}

// Screenshots: public/projects/lakehouse/gallery.json lists { file, caption, alt }; only
// entries whose image exists and that have a caption are shown.
function readGallery() {
  const dir = join(process.cwd(), "public", "projects", "lakehouse");
  try {
    const list = JSON.parse(readFileSync(join(dir, "gallery.json"), "utf8"));
    return list.filter((item) => item?.file && item?.caption && existsSync(join(dir, item.file)));
  } catch {
    return [];
  }
}

export function loadLakehouse() {
  const snapshot = readSnapshot();
  const progress = snapshot.progress && typeof snapshot.progress === "object" ? snapshot.progress : null;

  const layers = Object.fromEntries(LAYERS.map((layer) => [layer, valid(progress?.layers?.[layer]) || DEFAULTS.layers[layer]]));

  const remote = new Map((Array.isArray(progress?.items) ? progress.items : []).filter((i) => i?.id && valid(i.status)).map((i) => [i.id, i]));
  const items = DEFAULTS.items.map((item) => {
    const override = remote.get(item.id);
    remote.delete(item.id);
    return override ? { ...item, ...override, status: override.status } : item;
  });
  // Items that only exist in progress.json are shown too, when they name a known layer.
  remote.forEach((item) => { if (LAYERS.includes(item.layer) && item.label) items.push(item); });

  const statusOf = Object.fromEntries(items.map((i) => [i.id, i.status]));
  const updated = (typeof progress?.updated === "string" && progress.updated) || snapshot.lastCommit || null;

  return {
    layers,
    items,
    statusOf,
    updated,
    fromRepo: Boolean(progress),
    commits: (snapshot.commits || []).filter((c) => c?.message),
    docs: snapshot.docs || [],
    buildLog: parseBuildLog(snapshot.buildLogMarkdown),
    gallery: readGallery(),
  };
}

export function lakehouseSummary(layers = loadLakehouse().layers) {
  const parts = LAYERS.map((layer) => `${layer[0].toUpperCase()}${layer.slice(1)} ${SUMMARY_WORD[layers[layer]]}`);
  return `${parts.join(" · ")} · PySpark, Delta Lake, Unity Catalog`;
}

export function formatDate(value) {
  if (!value) return null;
  const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
