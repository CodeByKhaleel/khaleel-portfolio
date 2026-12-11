"use client";

import { useState } from "react";
import { ToolMark } from "../DataStudio";
import Modal from "../workflow/Modal";
import TiltCard from "../workflow/TiltCard";
import { highlightJsonLine } from "../workflow/jsonHighlight";

// Fictional site, fake selectors. Shows the shape of a per-site script, not real code.
const SCRIPT_SKETCH = `// abc-university.ts  ·  fictional site, fake selectors
import { chromium } from "playwright";
import * as cheerio from "cheerio";
import { toStandardRecord } from "./shared/standard-record";

export async function extract() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("https://www.abc-university.example/courses");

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

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };

// Maintenance loop: failure → alert → fix → success.
const LOOP = [
  {
    label: "Run failed",
    tone: "fail",
    icon: <svg viewBox="0 0 24 24" {...stroke}><path d="M8 7.5V6a4 4 0 018 0v1.5" /><rect x="6.5" y="7.5" width="11" height="12" rx="5.5" /><path d="M12 11v8.5M3 12h3.5M17.5 12H21M4 6.5l3 2M20 6.5l-3 2M4 18.5l3-2M20 18.5l-3-2" /></svg>,
  },
  {
    label: "Slack alert",
    tone: "alert",
    icon: <img src={`${BASE_PATH}/tool-icons/slack.svg`} alt="" width="20" height="20" />,
  },
  {
    label: "Script fixed",
    tone: "fix",
    icon: <svg viewBox="0 0 24 24" {...stroke}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.6 15a1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.6a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" /></svg>,
  },
  {
    label: "Run succeeds",
    tone: "ok",
    icon: <svg viewBox="0 0 24 24" {...stroke} strokeWidth={2.4}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  },
];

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
              {LOOP.map((step) => (
                <li key={step.label} className={`etl-loop-step etl-loop-step--${step.tone}`}>
                  <span className="etl-loop-icon" aria-hidden="true">{step.icon}</span>
                  <span className="etl-loop-label">{step.label}</span>
                </li>
              ))}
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
