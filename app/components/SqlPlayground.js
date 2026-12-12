"use client";

import { useEffect, useRef, useState } from "react";
import { TABLES, COLLECTIONS, SCHEMA } from "./playground/data";

const PRESETS = {
  postgres: [
    { label: "Runs by outcome", query: "SELECT status, COUNT(*) AS runs\nFROM applications\nGROUP BY status\nORDER BY runs DESC;" },
    { label: "Success rate by university", query: "SELECT u.name,\n       COUNT(*) AS runs,\n       ROUND(100.0 * COUNT(*) FILTER (WHERE a.status = 'success') / COUNT(*), 1) AS success_pct\nFROM applications a\nJOIN universities u ON u.id = a.university_id\nGROUP BY u.name\nORDER BY success_pct DESC, runs DESC\nLIMIT 6;" },
    { label: "Slowest successful runs", query: "SELECT id, university_id, duration_sec\nFROM applications\nWHERE status = 'success'\nORDER BY duration_sec DESC\nLIMIT 5;" },
    { label: "Runs per month", query: "SELECT run_month,\n       COUNT(*) AS runs,\n       ROUND(AVG(duration_sec), 0) AS avg_sec\nFROM applications\nGROUP BY run_month\nORDER BY run_month;" },
    { label: "Courses by level and mode", query: "SELECT level, mode, COUNT(*) AS courses\nFROM courses\nGROUP BY level, mode\nORDER BY courses DESC;" },
  ],
  mongodb: [
    { label: "Runs by outcome", query: "db.applications.aggregate([\n  { $group: { _id: \"$status\", runs: { $sum: 1 } } },\n  { $sort: { runs: -1 } }\n])" },
    { label: "Success rate by university", query: "db.applications.aggregate([\n  { $lookup: { from: \"universities\", localField: \"university_id\", foreignField: \"_id\", as: \"u\" } },\n  { $unwind: \"$u\" },\n  { $group: {\n      _id: \"$u.name\",\n      runs: { $sum: 1 },\n      ok: { $sum: { $cond: [{ $eq: [\"$status\", \"success\"] }, 1, 0] } }\n  } },\n  { $project: { runs: 1, success_pct: { $round: [{ $multiply: [{ $divide: [\"$ok\", \"$runs\"] }, 100] }, 1] } } },\n  { $sort: { success_pct: -1, runs: -1 } },\n  { $limit: 6 }\n])" },
    { label: "Slowest successful runs", query: "db.applications.find(\n  { status: \"success\" },\n  { university_id: 1, duration_sec: 1 }\n).sort({ duration_sec: -1 }).limit(5)" },
    { label: "Runs per month", query: "db.applications.aggregate([\n  { $group: { _id: \"$run_month\", runs: { $sum: 1 }, avg_sec: { $avg: \"$duration_sec\" } } },\n  { $project: { runs: 1, avg_sec: { $round: [\"$avg_sec\", 0] } } },\n  { $sort: { _id: 1 } }\n])" },
    { label: "Courses by level and mode", query: "db.courses.aggregate([\n  { $group: { _id: { level: \"$level\", mode: \"$mode\" }, courses: { $sum: 1 } } },\n  { $sort: { courses: -1 } }\n])" },
  ],
};

const DIALECTS = { postgres: "PostgreSQL", mongodb: "MongoDB" };

// The query engines are only downloaded when the playground comes near the screen or is used.
let enginesPromise;
function loadEngines() {
  enginesPromise ||= Promise.all([import("./playground/sql"), import("./playground/mongo")])
    .then(([sql, mongo]) => ({ runSql: sql.runSql, runMongo: mongo.runMongo }));
  return enginesPromise;
}

async function execute(dialect, query) {
  try {
    const { runSql, runMongo } = await loadEngines();
    const started = performance.now();
    const out = dialect === "postgres" ? runSql(query, TABLES) : runMongo(query, COLLECTIONS);
    return { ...out, ms: performance.now() - started };
  } catch (error) {
    return { error: error.message };
  }
}

const cell = (value) => (value === null ? "NULL" : typeof value === "object" ? JSON.stringify(value) : String(value));

export default function SqlPlayground() {
  const [dialect, setDialect] = useState("postgres");
  const [queries, setQueries] = useState({ postgres: PRESETS.postgres[0].query, mongodb: PRESETS.mongodb[0].query });
  const [result, setResult] = useState(null);
  const query = queries[dialect];

  const sectionRef = useRef(null);
  const runIdRef = useRef(0);

  function run(nextDialect = dialect, nextQuery = queries[nextDialect]) {
    const id = ++runIdRef.current;
    execute(nextDialect, nextQuery).then((next) => { if (id === runIdRef.current) setResult(next); });
  }

  useEffect(() => {
    const runFirst = () => run("postgres", PRESETS.postgres[0].query);
    const el = sectionRef.current;
    if (!el || !("IntersectionObserver" in window)) { runFirst(); return undefined; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { io.disconnect(); if (runIdRef.current === 0) runFirst(); }
    }, { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
    // Runs once on mount; run() only reads state through its arguments here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function pickDialect(next) {
    setDialect(next);
    run(next);
  }
  function pickPreset(preset) {
    setQueries((q) => ({ ...q, [dialect]: preset.query }));
    run(dialect, preset.query);
  }
  function onKeyDown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); run(); }
  }

  const rows = result?.rows?.slice(0, 50) || [];
  const isMongo = dialect === "mongodb";

  return (
    <section ref={sectionRef} className="section section--compact" id="playground">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Query playground · sample data</p>
          <h2 className="section-title">Ask the data a question.</h2>
          <p className="lead">Run real queries against a small made-up dataset, in PostgreSQL or MongoDB. Nothing here is real student or company data.</p>
        </div>
        <div className="console pg">
          <div className="console-bar">
            <span className="console-dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="console-title">query · sample dataset</span>
            <div className="console-tabs" role="group" aria-label="Choose a query language">
              {Object.entries(DIALECTS).map(([key, label]) => <button key={key} type="button" aria-pressed={dialect === key} onClick={() => pickDialect(key)}>{label}</button>)}
            </div>
          </div>
          <div className="pg-body">
            <aside className="pg-side" aria-label="Dataset and example queries">
              <p className="pg-label">{isMongo ? "Collections" : "Tables"}</p>
              <ul className="pg-schema">
                {Object.entries(SCHEMA).map(([name, cols]) => (
                  <li key={name}><b>{name}</b><span>{(isMongo ? ["_id", ...cols.slice(1)] : cols).join(", ")}</span></li>
                ))}
              </ul>
              <p className="pg-label">Try an example</p>
              <div className="pg-presets">
                {PRESETS[dialect].map((preset) => <button key={preset.label} type="button" onClick={() => pickPreset(preset)}>{preset.label}</button>)}
              </div>
            </aside>
            <div className="pg-main">
              <label className="sr-only" htmlFor="pg-editor">{isMongo ? "MongoDB query" : "SQL query"}</label>
              <textarea id="pg-editor" className="pg-editor" spellCheck="false" value={query} rows={Math.min(14, Math.max(5, query.split("\n").length + 1))}
                onChange={(e) => setQueries((q) => ({ ...q, [dialect]: e.target.value }))} onKeyDown={onKeyDown} />
              <div className="pg-actions">
                <button type="button" className="pg-run" onClick={() => run()}>Run query ▸</button>
                <span>Ctrl / ⌘ + Enter</span>
              </div>
              <div className="pg-result" role="status" aria-live="polite">
                {result?.error && <p className="pg-error">⚠ {result.error}</p>}
                {result && !result.error && (
                  <>
                    <p className="pg-meta">{result.rows.length} row{result.rows.length === 1 ? "" : "s"} · {result.ms.toFixed(1)} ms{result.rows.length > 50 ? " · showing first 50" : ""}</p>
                    <div className="console-table-wrap">
                      <table className="console-table">
                        <thead><tr>{result.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} className={typeof v === "number" ? "is-num" : undefined}>{cell(v)}</td>)}</tr>)}</tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
        <p className="metric-caption">Runs entirely in your browser on invented sample data. It supports common SELECT / find / aggregate features, not the full language.</p>
      </div>
    </section>
  );
}
