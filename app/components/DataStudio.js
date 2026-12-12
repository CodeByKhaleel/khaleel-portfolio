"use client";

import { useEffect, useRef, useState } from "react";

const STAGES = ["Extract", "Normalize", "Validate", "Load"];

const SOURCES = {
  playwright: {
    label: "Playwright · dynamic site",
    raw: [
      { course: "MSc Data Science (Full-time)", intake: "Sept 2026", length: "1 year" },
      { course: "BSc Computer Science (Part-time)", intake: "Jan 2027", length: "" },
    ],
    clean: [
      { course: "Data Science", level: "Masters", intake: "2026-09", mode: "Full-time", length: "12 mo" },
      { course: "Computer Science", level: "Bachelors", intake: "2027-01", mode: "Part-time", length: null },
    ],
    logs: [
      "launch chromium · open /courses · handle cookie banner",
      "paginate 3 pages · expand dropdowns · 2 course records",
      "map intake dates, course level, attendance type",
      "check required fields · 1 record flagged: missing duration",
      "write import file · 1 ready, 1 held for review",
    ],
  },
  scrapy: {
    label: "Scrapy · HTTP crawl",
    raw: [
      { course: "M.Sc. Data Sci. – FT", intake: "09/2026", length: "12 months" },
      { course: "B.Sc. Comp. Sci. – PT", intake: "01/2027", length: "" },
    ],
    clean: [
      { course: "Data Science", level: "Masters", intake: "2026-09", mode: "Full-time", length: "12 mo" },
      { course: "Computer Science", level: "Bachelors", intake: "2027-01", mode: "Part-time", length: null },
    ],
    logs: [
      "spider start · follow course links over HTTP · no browser",
      "parse listing pages · yield 2 items",
      "apply shared normalizers: dates, level, campus, duration",
      "check required fields · 1 record flagged: missing duration",
      "write import file · 1 ready, 1 held for review",
    ],
  },
};

export function PipelineConsole() {
  const [source, setSource] = useState("playwright");
  const [stage, setStage] = useState(-1);
  const [running, setRunning] = useState(false);
  const rootRef = useRef(null);
  const startedRef = useRef(false);
  const data = SOURCES[source];

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !startedRef.current) {
        startedRef.current = true;
        setStage(0);
        setRunning(true);
      }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    if (stage >= STAGES.length) { setRunning(false); return; }
    const id = setTimeout(() => setStage((s) => s + 1), 1300);
    return () => clearTimeout(id);
  }, [running, stage]);

  function run(next = source) {
    setSource(next);
    setStage(0);
    setRunning(true);
  }

  const done = stage >= STAGES.length;
  const rows = stage >= 1 ? data.clean : data.raw;
  const cols = stage >= 1 ? ["course", "level", "intake", "mode", "length"] : ["course", "intake", "length"];

  return (
    <section className="section section--compact" ref={rootRef}>
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Live pipeline · sample data</p>
          <h2 className="section-title">From a messy page to a clean import file.</h2>
          <p className="lead">Watch a sample record move through the same four steps I use on real work: extract, normalize, validate, load.</p>
        </div>
        <div className="console">
          <div className="console-bar">
            <span className="console-dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="console-title">pipeline run · {data.label}</span>
            <div className="console-tabs" role="group" aria-label="Choose a sample source">
              {Object.entries(SOURCES).map(([key, item]) => (
                <button key={key} type="button" aria-pressed={source === key} onClick={() => run(key)}>{key === "playwright" ? "Playwright" : "Scrapy"}</button>
              ))}
            </div>
          </div>
          <ol className="dag" aria-label="Pipeline stages">
            {STAGES.map((name, i) => (
              <li key={name} className={i < stage ? "is-done" : i === stage ? "is-active" : ""} aria-current={i === stage ? "step" : undefined}>
                <span className="dag-node">{i < stage ? "✓" : i + 1}</span>
                <span className="dag-name">{name}</span>
              </li>
            ))}
          </ol>
          <div className="console-body">
            <div className="console-log" role="log" aria-live="polite">
              {stage < 0 && <p className="log-idle">$ waiting to run…</p>}
              {data.logs.slice(0, Math.min(stage + 1, STAGES.length + 1)).map((line, i) => (
                <p key={line}><b>{String(i).padStart(2, "0")}</b> {line}</p>
              ))}
              {done && <p className="log-ok">✓ run complete · 2 records processed</p>}
            </div>
            <div className="console-table-wrap">
              <table className="console-table">
                <caption>{stage >= 1 ? "Normalized records" : "Raw records"}</caption>
                <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                <tbody>
                  {rows.map((row, i) => {
                    const flagged = stage >= 2 && !row.length;
                    return (
                      <tr key={i} className={flagged ? "is-flagged" : undefined}>
                        {cols.map((c) => <td key={c}>{row[c] || (stage >= 2 ? "⚠ missing" : "—")}</td>)}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="console-foot">
                <span>{stage >= 3 ? "import_file.csv · 1 row ready · 1 held" : "import_file.csv · pending"}</span>
                <button type="button" onClick={() => run()} disabled={running}>{done ? "Run again ↻" : running ? "Running…" : "Run"}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
