// Build-time snapshot of the Education Analytics Lakehouse repo, read by its project page.
// Uses the public GitHub API without a token. Every request is optional: on any failure the
// previous snapshot is kept (or an empty one written) and the page falls back to the bundled
// default statuses, so the build never fails because GitHub is unavailable.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = join(root, ".generated", "lakehouse.json");
const content = JSON.parse(readFileSync(join(root, "app", "content.json"), "utf8"));
const repoUrl = content.links?.lakehouseRepo;
const match = repoUrl?.match(/github\.com\/([^/]+)\/([^/#?]+)/);

const DOC_FILES = ["architecture.md", "engineering-build-log.md", "data-dictionary.md", "data-quality-rules.md", "design-decisions.md"];
const HEADERS = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-build" };

async function get(url, as = "json") {
  try {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    return as === "json" ? await res.json() : await res.text();
  } catch {
    return null;
  }
}

function previous() {
  try { return JSON.parse(readFileSync(outFile, "utf8")); } catch { return null; }
}

async function main() {
  const empty = { fetchedAt: null, progress: null, lastCommit: null, commits: [], docs: [], buildLogMarkdown: null };
  if (!match) return write(previous() || empty, "no lakehouse repo link in content.json");
  const [, owner, repo] = match;
  const api = `https://api.github.com/repos/${owner}/${repo}`;

  const commitsJson = await get(`${api}/commits?per_page=8`);
  if (!Array.isArray(commitsJson)) return write(previous() || empty, "GitHub unavailable, kept previous snapshot");

  const commits = commitsJson.map((c) => ({
    message: (c.commit?.message || "").split("\n")[0].slice(0, 140),
    date: c.commit?.committer?.date || c.commit?.author?.date || null,
    url: c.html_url,
  }));

  let progress = null;
  const progressText = await get(`https://raw.githubusercontent.com/${owner}/${repo}/HEAD/progress.json`, "text");
  if (progressText) {
    try { progress = JSON.parse(progressText); } catch { progress = null; }
  }

  const docsJson = await get(`${api}/contents/docs`);
  const docs = Array.isArray(docsJson)
    ? docsJson.filter((f) => f.type === "file" && DOC_FILES.includes(f.name)).map((f) => ({ name: f.name, url: f.html_url }))
    : [];

  let buildLogMarkdown = null;
  if (docs.some((d) => d.name === "engineering-build-log.md")) {
    buildLogMarkdown = await get(`https://raw.githubusercontent.com/${owner}/${repo}/HEAD/docs/engineering-build-log.md`, "text");
  }

  write({ fetchedAt: new Date().toISOString(), progress, lastCommit: commits[0]?.date || null, commits, docs, buildLogMarkdown }, "fetched");
}

function write(data, note) {
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(data, null, 2));
  console.log(`[lakehouse] ${note}`);
}

main().catch((error) => {
  console.warn("[lakehouse] snapshot skipped:", error?.message);
  if (!existsSync(outFile)) write({ fetchedAt: null, progress: null, lastCommit: null, commits: [], docs: [], buildLogMarkdown: null }, "wrote empty snapshot");
});
