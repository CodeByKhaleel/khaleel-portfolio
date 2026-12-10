"use client";

import { useState } from "react";
import Modal from "../workflow/Modal";
import StatusBadge from "./StatusBadge";

const NODES = [
  { id: "csv", title: "CSV files", schema: "data/sample/ in the repo", detail: "4 synthetic datasets: applications, students, courses, universities. 300 rows each, with intentional quality issues." },
  { id: "bronze", title: "Bronze", schema: "education_lakehouse.bronze", detail: "Spark DataFrame reads of the CSVs, written to Delta tables. Source preserved, mostly strings." },
  { id: "silver", title: "Silver", schema: "education_lakehouse.silver", detail: "Clean · validate · standardise · reject with reason." },
  { id: "gold", title: "Gold", schema: "education_lakehouse.gold", detail: "Business-facing aggregates." },
];

const COLUMNS = ["application_id", "student_id", "course_id", "applied_on", "status"];

// Fictional rows, illustrative only.
const BRONZE_ROWS = [
  { key: "a", cells: ["APP-0107", "STU-0042", "CRS-019", "12/03/2026", " submitted "] },
  { key: "b", cells: ["APP-0107", "STU-0042", "CRS-019", "12/03/2026", " submitted "] },
  { key: "c", cells: ["APP-0212", "STU-0090", "CRS-999", "2026-02-27", "ACCEPTED"] },
  { key: "d", cells: ["APP-0230", "STU-0011", "CRS-004", "2026-03-01", "Pending"] },
];

const STEPS = [
  {
    title: "Land in Bronze",
    item: "csv-ingestion",
    text: "The CSV is read with Spark and written to a Bronze Delta table as-is. Dates and statuses stay as raw strings.",
    view: (rows) => rows,
  },
  {
    title: "Profile the data",
    item: "profiling",
    text: "Profiling counts records, nulls and distinct values, and identifies the duplicate application.",
    view: (rows) => rows,
    mark: { b: "dupe" },
  },
  {
    title: "Convert the string date",
    item: "type-corrections",
    text: "“12/03/2026” becomes a real date, 2026-03-12, so it can be filtered and aggregated.",
    view: (rows) => rows.map((r) => (r.key === "a" || r.key === "b" ? { ...r, cells: [...r.cells.slice(0, 3), "2026-03-12", r.cells[4]], changed: [3] } : r)),
    mark: { b: "dupe" },
  },
  {
    title: "Drop the duplicate",
    item: "dedup-rules",
    text: "Exact duplicates are removed, so APP-0107 is counted once.",
    view: (rows) => STEPS[2].view(rows).filter((r) => r.key !== "b"),
  },
  {
    title: "Standardise categories",
    item: "categorical-standardisation",
    text: "Status values are trimmed and mapped to one spelling: Submitted, Accepted, Pending.",
    view: (rows) => STEPS[3].view(rows).map((r) => ({ ...r, cells: [...r.cells.slice(0, 4), { " submitted ": "Submitted", ACCEPTED: "Accepted" }[r.cells[4]] || r.cells[4]], changed: [...(r.changed || []), ...(r.cells[4] !== "Pending" ? [4] : [])] })),
  },
  {
    title: "Reject with a reason",
    item: "referential-integrity",
    text: "APP-0212 points to CRS-999, which is not in the courses table. It moves to a rejected table with its reason instead of silently disappearing.",
    view: (rows) => STEPS[4].view(rows),
    mark: { c: "reject" },
    rejected: true,
  },
];

function Walkthrough({ statusOf }) {
  const [index, setIndex] = useState(0);
  const step = STEPS[index];
  const rows = step.view(BRONZE_ROWS);
  const rejectedStep = step.rejected;
  const status = statusOf[step.item] || "planned";

  return (
    <div className="lh-walk">
      <ol className="lh-walk-steps" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <button type="button" aria-current={i === index ? "step" : undefined} className={i === index ? "is-active" : ""} onClick={() => setIndex(i)}>
              <span>{String(i + 1).padStart(2, "0")}</span>{s.title}
            </button>
          </li>
        ))}
      </ol>

      <div className="lh-walk-body">
        <div className="lh-walk-head">
          <div><p className="lh-walk-layer">{index === 0 ? "BRONZE" : "BRONZE → SILVER"}</p><h3>{step.title}</h3></div>
          <StatusBadge status={status} />
        </div>
        <p className="lh-walk-text">{step.text}</p>
        {status === "planned" && <p className="lh-walk-planned">This rule is planned. The step shows what it will do, not something already running.</p>}

        <div className="etl-std-wrap">
          <table className="etl-std lh-walk-table">
            <thead><tr>{COLUMNS.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className={step.mark?.[r.key] === "dupe" ? "is-dupe" : step.mark?.[r.key] === "reject" ? "is-reject" : ""}>
                  {r.cells.map((cell, i) => <td key={i} className={r.changed?.includes(i) ? "is-changed" : ""}>{cell === " submitted " ? "␣submitted␣" : cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {step.mark?.b === "dupe" && index === 1 && <p className="lh-walk-flag">Duplicate identified: APP-0107 appears twice.</p>}
        {rejectedStep && (
          <div className="lh-walk-rejected">
            <span className="portal-card-label">REJECTED RECORDS</span>
            <p><code>APP-0212</code> reason: <strong>application references unknown course</strong></p>
          </div>
        )}

        <div className="lh-walk-nav">
          <button type="button" className="button button--secondary" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>← Back</button>
          <button type="button" className="button" disabled={index === STEPS.length - 1} onClick={() => setIndex((i) => i + 1)}>Next step →</button>
        </div>
      </div>
    </div>
  );
}

export default function MedallionDiagram({ layers, statusOf }) {
  const [open, setOpen] = useState(false);
  const statusFor = (id) => (id === "csv" ? "implemented" : layers[id]);

  return (
    <section className="section section--compact">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">Architecture</p><h2 className="section-title">The Medallion pipeline.</h2><p className="lead">Raw CSV files move through three Unity Catalog schemas. Layers are coloured by their real status.</p></div>
        <div className="lh-diagram">
          <ol className="lh-flow">
            {NODES.map((node) => {
              const status = statusFor(node.id);
              return (
                <li key={node.id} className={`lh-node lh-node--${node.id} lh-node--${status}`}>
                  <div className="lh-node-top"><strong>{node.title}</strong><StatusBadge status={status} /></div>
                  <code>{node.schema}</code>
                  <p>{node.detail}</p>
                </li>
              );
            })}
          </ol>
          <div className="lh-diagram-foot">
            <p><span className="arch-tag arch-tag--portal">Unity Catalog</span> catalog <code>education_lakehouse</code> · schemas <code>bronze</code>, <code>silver</code>, <code>gold</code></p>
            <button type="button" className="button button--secondary" onClick={() => setOpen(true)}>Follow one messy record →</button>
          </div>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="One messy record, Bronze to Silver" kicker="Fictional sample · each step shows its real status" wide>
        <Walkthrough statusOf={statusOf} />
        <p className="wf-modal-foot">Illustrative sample, not real output.</p>
      </Modal>
    </section>
  );
}
