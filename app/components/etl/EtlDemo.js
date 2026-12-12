"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "../workflow/hooks";
import { useInView } from "../useInView";

// Illustrative only: fictional universities, values, selectors and counts.
const FIELDS = ["course", "level", "intakes", "duration_months", "attendance", "campus"];

const SOURCES = {
  abcUniversity: {
    name: "ABC University",
    layout: "Course cards",
    log: ["opening source", "reading course list", "following 'Next page' (2 of 2)", "reading course cards", "returning raw values"],
    raw: [
      { title: "MSc Data Science", start: "Starts Sept 2026 / Jan 2027", length: "1 yr full-time", place: "Main Campus" },
      { title: "BSc Computer Science", start: "Autumn 2026", length: "3 years full-time", place: "City Campus" },
      { title: "MA Digital Marketing", start: "Intake: TBC", length: "18 months part-time", place: "Online" },
    ],
    clean: [
      ["Data Science", "Masters", "2026-09, 2027-01", "12", "Full-time", "Main Campus"],
      ["Computer Science", "Bachelors", "2026-09", "36", "Full-time", "City Campus"],
      ["Digital Marketing", "Masters", null, "18", "Part-time", "Online"],
    ],
    flag: { row: 2, reason: "could not parse intake “Intake: TBC”", fix: "2027-01" },
    load: { loaded: 3, replaced: 2 },
  },
  defCollege: {
    name: "DEF College",
    layout: "Course table",
    log: ["opening source", "reading course list", "reading table rows", "expanding ‘More details’ rows", "returning raw values"],
    raw: [
      { title: "Business Analytics", level: "PG", start: "January 2027", length: "12 months", mode: "FT", place: "Lakeside" },
      { title: "Nursing", level: "UG", start: "Sep-26", length: "4 yrs", mode: "Full time", place: "Lakeside" },
      { title: "Data Engineering", level: "PG", start: "Rolling", length: "1 year", mode: "FT", place: "Harbour St." },
    ],
    clean: [
      ["Business Analytics", "Masters", "2027-01", "12", "Full-time", "Lakeside"],
      ["Nursing", "Bachelors", "2026-09", "48", "Full-time", "Lakeside"],
      ["Data Engineering", "Masters", null, "12", "Full-time", "Harbour St."],
    ],
    flag: { row: 2, reason: "could not parse intake “Rolling”", fix: "2026-09, 2027-01" },
    load: { loaded: 3, replaced: 1 },
  },
  ghiInstitute: {
    name: "GHI Institute",
    layout: "Downloadable CSV sheet",
    log: ["opening source", "reading course list", "downloading course sheet", "parsing CSV rows", "returning raw values"],
    raw: [
      { line: "Cyber Security,Masters,Sept 2026 & Feb 2027,1 year,full-time,GHI Main" },
      { line: "Mechanical Engineering,Bachelors,Fall 2026,48 months,full time,GHI Main" },
      { line: "Marine Biology,Masters,,24 mo,part time,Bayside" },
    ],
    clean: [
      ["Cyber Security", "Masters", "2026-09, 2027-02", "12", "Full-time", "GHI Main"],
      ["Mechanical Engineering", "Bachelors", "2026-09", "48", "Full-time", "GHI Main"],
      ["Marine Biology", "Masters", null, "24", "Part-time", "Bayside"],
    ],
    flag: { row: 2, reason: "could not parse intake (empty cell)", fix: "2027-01" },
    load: { loaded: 3, replaced: 2 },
  },
};

const STAGES = [
  { label: "SOURCE", title: "Pick a source", note: "Each fictional university publishes the same kind of information in a different layout." },
  { label: "EXTRACT", title: "Extract", note: "A script written for that site navigates it and pulls out the raw text exactly as published." },
  { label: "TRANSFORM", title: "Transform", note: "Raw values are mapped into the team’s standard record. Anything that cannot be parsed is flagged, not guessed." },
  { label: "REVIEW", title: "Review", note: "People review the output before load. The flagged row is fixed by a reviewer." },
  { label: "LOAD", title: "Load", note: "The script hands its records to the existing pipeline, which loads them into MongoDB." },
  { label: "MONITOR", title: "Monitor", note: "Scheduled runs keep the data current. When a site changes, a failed run alerts Slack and the script gets fixed." },
];

function SourceView({ id, source }) {
  if (id === "abcUniversity") {
    return (
      <div className="etl-cards">
        {source.raw.map((r) => (
          <div key={r.title} className="etl-course-card"><strong>{r.title}</strong><span>{r.start}</span><span>{r.length}</span><small>{r.place}</small></div>
        ))}
      </div>
    );
  }
  if (id === "defCollege") {
    return (
      <div className="etl-src-table-wrap">
        <table className="etl-src-table">
          <thead><tr><th>Programme</th><th>Level</th><th>Start</th><th>Length</th><th>Mode</th><th>Location</th></tr></thead>
          <tbody>{source.raw.map((r) => <tr key={r.title}><td>{r.title}</td><td>{r.level}</td><td>{r.start}</td><td>{r.length}</td><td>{r.mode}</td><td>{r.place}</td></tr>)}</tbody>
        </table>
      </div>
    );
  }
  return (
    <div className="etl-csv">
      <div className="etl-csv-file"><span aria-hidden="true">▤</span> courses-2026.csv <small>download</small></div>
      <pre>{"course,level,intake,duration,study_mode,campus\n" + source.raw.map((r) => r.line).join("\n")}</pre>
    </div>
  );
}

function rawValues(id, r) {
  if (id === "ghiInstitute") return [r.line];
  return [r.title, r.level, r.start, r.length, r.mode, r.place].filter(Boolean);
}

export default function EtlDemo() {
  const reducedMotion = useReducedMotion();
  const [sourceId, setSourceId] = useState("abcUniversity");
  const [stage, setStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [logCount, setLogCount] = useState(0);
  // Only animate while the demo is on screen and the tab is visible.
  const [demoRef, active] = useInView();
  const source = SOURCES[sourceId];

  useEffect(() => { if (reducedMotion) setAutoPlay(false); }, [reducedMotion]);
  useEffect(() => {
    if (!autoPlay || !active) return undefined;
    const timer = window.setTimeout(() => setStage((s) => (s + 1) % STAGES.length), 5600);
    return () => window.clearTimeout(timer);
  }, [autoPlay, stage, active]);

  // Script log lines appear one by one during the extract stage.
  useEffect(() => {
    if (stage !== 1) return undefined;
    if (reducedMotion || !active) { setLogCount(source.log.length); return undefined; }
    setLogCount(0);
    const timer = window.setInterval(() => setLogCount((n) => { if (n >= source.log.length) { window.clearInterval(timer); return n; } return n + 1; }), 520);
    return () => window.clearInterval(timer);
  }, [stage, sourceId, reducedMotion, source.log.length, active]);

  const go = (next) => { setAutoPlay(false); setStage(next); };
  const reviewed = stage >= 3;

  return (
    <section ref={demoRef} className="section section--compact">
      <div className="container">
        <div className="workflow-board interactive-workflow etl-board">
          <div className="workflow-board-header">
            <div>
              <p className="eyebrow">Sample run with fictional universities</p>
              <h2 className="section-title">Same data. Different websites. One standard.</h2>
              <p>Follow three fictional sources from their own layout to one standard record, through people’s review, the pipeline and the maintenance loop.</p>
            </div>
            <div className="workflow-board-meta"><span>SAMPLE RUN</span><span>FICTIONAL DATA</span><span>ONE STANDARD</span></div>
          </div>

          <div className="etl-sources" role="group" aria-label="Choose a fictional university">
            {Object.entries(SOURCES).map(([id, s]) => (
              <button key={id} type="button" aria-pressed={sourceId === id} className={sourceId === id ? "is-selected" : ""} onClick={() => setSourceId(id)}>
                <strong>{s.name}</strong><small>{s.layout}</small>
              </button>
            ))}
          </div>

          <div className="workflow-tabs" role="group" aria-label="Run stages">
            {STAGES.map((s, index) => (
              <button key={s.label} type="button" className={`workflow-tab${stage === index ? " workflow-tab--active" : ""}`} aria-pressed={stage === index} onClick={() => go(index)}>
                <span>{String(index + 1).padStart(2, "0")}</span>{s.label}
              </button>
            ))}
            <button className="workflow-replay" type="button" onClick={() => setAutoPlay((v) => !v)}>{autoPlay ? "pause" : "play"} run</button>
          </div>

          <div className="workflow-live-label"><span className="workflow-live-dot" /> Stage {String(stage + 1).padStart(2, "0")} · {STAGES[stage].title} · {source.name}</div>

          <div className="etl-canvas" aria-live="polite">
            <div className="etl-main">
              {stage === 0 && (
                <article className="etl-panel"><div className="workflow-panel-label">SOURCE · {source.layout.toUpperCase()}</div><SourceView id={sourceId} source={source} /></article>
              )}

              {stage === 1 && (
                <div className="etl-split">
                  <article className="etl-panel etl-panel--log">
                    <div className="workflow-panel-label">SCRIPT LOG · {source.name.toUpperCase()}</div>
                    <div className="etl-log">
                      {source.log.slice(0, logCount).map((line, i) => <p key={line}><span>{String(i + 1).padStart(2, "0")}</span>{line}{i === source.log.length - 1 ? " ✓" : "…"}</p>)}
                    </div>
                  </article>
                  <article className="etl-panel">
                    <div className="workflow-panel-label">RAW VALUES · AS PUBLISHED</div>
                    <ul className="etl-raw">
                      {source.raw.map((r, i) => (
                        <li key={i} className={logCount >= source.log.length - 1 ? "is-in" : ""} style={{ transitionDelay: `${i * 120}ms` }}>
                          {rawValues(sourceId, r).map((v) => <code key={v}>&quot;{v}&quot;</code>)}
                        </li>
                      ))}
                    </ul>
                  </article>
                </div>
              )}

              {(stage === 2 || stage === 3) && (
                <article className="etl-panel">
                  <div className="workflow-panel-label">{stage === 2 ? "TRANSFORM · TEAM STANDARD RECORD" : "REVIEW · PEOPLE BEFORE LOAD"}</div>
                  {stage === 3 && <p className="etl-review-badge"><span aria-hidden="true">●</span> Reviewed by people before load</p>}
                  <div className="etl-std-wrap">
                    <table className="etl-std">
                      <thead><tr>{FIELDS.map((f) => <th key={f} scope="col">{f}</th>)}</tr></thead>
                      <tbody>
                        {source.clean.map((row, r) => {
                          const flagged = r === source.flag.row;
                          return (
                            <tr key={r} className={flagged ? (reviewed ? "is-fixed" : "is-flagged") : ""}>
                              {row.map((cell, c) => (
                                <td key={c} className={stage === 2 && !reducedMotion ? "etl-snap" : ""} style={stage === 2 ? { animationDelay: `${(r * FIELDS.length + c) * 70}ms` } : undefined}>
                                  {cell === null ? (reviewed ? <span className="etl-fixed">{source.flag.fix} <b>✓ fixed by reviewer</b></span> : <span className="etl-fail">⚠ could not parse</span>) : cell}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className={`etl-flag-note${reviewed ? " is-fixed" : ""}`}>{reviewed ? `Reviewer confirmed the intake on the source page and corrected the row.` : `Flagged for human review: ${source.flag.reason}.`}</p>
                </article>
              )}

              {stage === 4 && (
                <div className="etl-load">
                  <div className="etl-load-flow" aria-label="Load path">
                    <span className="arch-tag arch-tag--mine">My script</span><i aria-hidden="true">→</i>
                    <span className="etl-load-node">returns standard records</span><i aria-hidden="true">→</i>
                    <span className="arch-tag arch-tag--team">Pipeline</span><i aria-hidden="true">→</i>
                    <span className="etl-load-node etl-load-node--db">MongoDB</span>
                  </div>
                  <div className="etl-load-stats">
                    <div><b>{source.load.loaded}</b><small>records loaded</small></div>
                    <div><b>{source.load.replaced}</b><small>past intakes replaced</small></div>
                    <p>Sample counts for this fictional source.</p>
                  </div>
                  <p className="etl-load-caption">Handed to the pipeline → loaded into MongoDB. The load step belongs to the existing pipeline.</p>
                </div>
              )}

              {stage === 5 && (
                <article className="etl-panel">
                  <div className="workflow-panel-label">SCHEDULED RUNS · {source.name.toUpperCase()}</div>
                  <ol className="etl-monitor">
                    <li className="is-ok"><span>02:00</span><b>✓</b> Scheduled run succeeded</li>
                    <li className="is-fail"><span>02:00</span><b>✗</b> Run failed: course list not found (site layout changed)</li>
                    <li className="is-alert"><span>02:01</span><b>!</b> Slack alert sent to the team</li>
                    <li className="is-fix"><span>10:30</span><b>✎</b> I updated the script for the new layout</li>
                    <li className="is-ok"><span>10:45</span><b>✓</b> Re-run succeeded</li>
                  </ol>
                </article>
              )}
            </div>
            <aside className="workflow-side-note">
              <span className="workflow-note-index">{String(stage + 1).padStart(2, "0")}</span>
              <strong>{STAGES[stage].title}</strong>
              <p>{STAGES[stage].note}</p>
            </aside>
          </div>

          <div className="workflow-board-footer"><span>Illustrative sample, no live data.</span><span>click a source or a stage to inspect it</span></div>
        </div>
      </div>
    </section>
  );
}
