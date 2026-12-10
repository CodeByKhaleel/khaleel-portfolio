"use client";

import { useState } from "react";
import { ToolMark } from "../DataStudio";
import Modal from "../workflow/Modal";
import TiltCard from "../workflow/TiltCard";
import { highlightJsonLine } from "../workflow/jsonHighlight";

// Fictional site, fake selectors. Shows the shape of a per-site script, not real code.
const SCRIPT_SKETCH = `// northbridge.ts  ·  fictional site, fake selectors
import { chromium } from "playwright";
import * as cheerio from "cheerio";
import { toStandardRecord } from "./shared/standard-record";

export async function extract() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("https://www.northbridge.example/courses");

  const raw = [];
  while (true) {
    const $ = cheerio.load(await page.content());
    $(".course-card").each((_, card) => {
      raw.push({
        title: $(card).find(".course-card__title").text(),
        intake: $(card).find("[data-field='start']").text(),
        duration: $(card).find("[data-field='length']").text(),
        campus: $(card).find(".course-card__campus").text(),
      });
    });
    const next = page.locator("a[rel='next']");
    if (!(await next.isVisible())) break;
    await next.click();
  }

  await browser.close();
  // Same shape from every script; the pipeline loads what is returned.
  return raw.map(toStandardRecord);
}`;

const MAPPING = [
  { raw: "Sept", field: "intake month", out: "09" },
  { raw: "Autumn 2026", field: "intakes", out: "2026-09" },
  { raw: "Starts Sept 2026 / Jan 2027", field: "intakes", out: "2026-09, 2027-01" },
  { raw: "18 months part-time", field: "duration_months · attendance", out: "18 · Part-time" },
  { raw: "1 yr full-time", field: "duration_months · attendance", out: "12 · Full-time" },
  { raw: "PG", field: "level", out: "Masters" },
  { raw: "Intake: TBC", field: "intakes", out: null },
];

// Index of a // comment that is not inside a string literal, or -1.
function commentStart(line) {
  let quote = null;
  for (let i = 0; i < line.length - 1; i += 1) {
    const ch = line[i];
    if (quote) { if (ch === quote && line[i - 1] !== "\\") quote = null; }
    else if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === "/" && line[i + 1] === "/") return i;
  }
  return -1;
}

function highlightTs(line) {
  const comment = commentStart(line);
  if (comment === 0 || (comment > 0 && line.slice(0, comment).trim() === "")) return <span className="etl-code-comment">{line}</span>;
  if (comment > 0) return <>{highlightJsonLine(line.slice(0, comment))}<span className="etl-code-comment">{line.slice(comment)}</span></>;
  return highlightJsonLine(line);
}

export default function EtlDesignCards() {
  const [modal, setModal] = useState(null);
  const close = () => setModal(null);

  return (
    <section className="section">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">Design choices</p><h2 className="section-title">What I built, and why.</h2></div>
        <div className="split-cards design-cards">
          <TiltCard>
            <div className="design-card-logos" aria-label="TypeScript and Playwright"><ToolMark tool={{ icon: "typescript" }} /><ToolMark tool={{ icon: "playwright" }} /></div>
            <h3>One script per university</h3>
            <p>Each site needed its own navigation and parsing: course cards, tables, downloadable sheets. A shared generic scraper could not follow them all, so every source got its own extraction logic.</p>
            <div className="design-card-actions"><button type="button" className="button button--secondary" onClick={() => setModal("script")}>See example</button></div>
          </TiltCard>
          <TiltCard>
            <h3>One standard out of every script</h3>
            <p>Messy values like “Sept”, “Autumn 2026” or “18 months part-time” mapped into fixed fields using the team’s helpers.</p>
            <div className="design-card-actions"><button type="button" className="button button--secondary" onClick={() => setModal("mapping")}>See example</button></div>
          </TiltCard>
          <TiltCard>
            <h3>Keeping it working</h3>
            <p>Scheduled runs reported failures to Slack. I investigated, fixed the script for the changed site, and re-ran it.</p>
            <ol className="etl-loop" aria-label="Maintenance loop">
              <li className="is-fail">Run failed</li><li className="is-alert">Slack alert</li><li>Script fixed</li><li className="is-ok">Run succeeds</li>
            </ol>
          </TiltCard>
          <TiltCard>
            <h3>Quality before load</h3>
            <p>Output was reviewed by people before import, so I kept scripts returning clean, consistent records to make review fast.</p>
          </TiltCard>
        </div>
      </div>

      <Modal open={modal === "script"} onClose={close} title="A per-site script, in sketch form" kicker="TypeScript · Playwright · cheerio · fictional" wide>
        <pre className="workflow-config-code arch-config-code etl-code" tabIndex={0} aria-label="Fictional TypeScript and Playwright extraction script">
          {SCRIPT_SKETCH.split("\n").map((line, i) => <span key={i}>{highlightTs(line)}{"\n"}</span>)}
        </pre>
        <p className="wf-modal-foot">Fictional site and selectors. Every real script followed its own site’s layout, but all returned the same standard record.</p>
      </Modal>

      <Modal open={modal === "mapping"} onClose={close} title="Messy values in, fixed fields out" kicker="Transform · team standard · fictional" wide>
        <div className="wf-table-wrap">
          <table className="wf-table">
            <caption className="sr-only">Raw published values and the standard fields they map to</caption>
            <thead><tr><th scope="col">As published</th><th scope="col">Standard field</th><th scope="col">Value</th></tr></thead>
            <tbody>
              {MAPPING.map((row) => (
                <tr key={row.raw} className={row.out === null ? "is-missing" : undefined}>
                  <td><code>&quot;{row.raw}&quot;</code></td>
                  <td><code>{row.field}</code></td>
                  <td>{row.out === null ? <strong>⚠ could not parse, flagged for review</strong> : <code>{row.out}</code>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="wf-modal-foot">The record format and field rules were defined by the team. Unparseable values are flagged for people to review instead of being guessed.</p>
      </Modal>
    </section>
  );
}
