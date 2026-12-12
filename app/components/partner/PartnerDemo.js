"use client";

import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "../workflow/hooks";
import { useInView } from "../useInView";
import { PARTNERS, TRENDS, scoreBreakdown } from "./data";
import { TagPill, sparkPath } from "./ui";

// Illustrative only: fictional partners, courses, search terms and weights.
const RAW = [
  {
    name: "partners",
    rows: [
      '{ name: "ABC University", country: "UK", tags: ["Express","Priority"], status: "Active" }',
      '{ name: "DEF College", country: "CA", tags: ["Priority","Exclusivity"], status: "Active" }',
      '{ name: "GHI Institute", country: "AU", tags: ["At risk","Marketing"], status: "Paused" }',
    ],
  },
  {
    name: "courses",
    rows: [
      '{ partner: "ABC University", course: "MSc Data Science" }',
      '{ partner: "DEF College", course: "Business Analytics" }',
      '{ partner: "GHI Institute", course: "Marine Biology" }',
    ],
  },
  {
    name: "search activity",
    rows: [
      '{ term: "data science uk", partner: "ABC University", at: "2026-06-02" }',
      '{ term: "business analytics canada", partner: "DEF College", at: "2026-06-02" }',
      '{ term: "marine biology", partner: "GHI Institute", at: "2026-06-03" }',
    ],
  },
];

const PIPELINE = [
  ["$match", "activity in the selected window"],
  ["$group", "by partner and by week / month / quarter"],
  ["$lookup", "join partner details and courses"],
  ["$project", "one summary row per partner and period"],
];

const SUMMARY = [
  ["ABC University", "W6", "rising", "12 courses"],
  ["DEF College", "W6", "steady", "8 courses"],
  ["GHI Institute", "W6", "cooling", "5 courses"],
];

const FILTERS = {
  country: ["United Kingdom", "Canada", "Australia"],
  tags: ["Express", "Priority", "Exclusivity", "Marketing", "At risk"],
  status: ["Active", "Paused", "Onboarding"],
};

const STAGES = [
  { label: "RAW DATA", title: "Raw data", note: "Partners, courses and search activity already existed, but only as separate raw collections." },
  { label: "MINE", title: "Mine", note: "Aggregation pipelines summarise the activity into weekly, monthly and quarterly views for each partner." },
  { label: "CACHE", title: "Cache", note: "Summaries are stored in Redis, so the dashboard loads fast even with large data." },
  { label: "FILTER", title: "Filter", note: "Country, tag and status pills narrow the table, and the chart redraws for the filtered set. Try the pills." },
  { label: "SCORE", title: "Score", note: "Each partner gets one priority score: tag weights + country score + recruitment-type score, normalised to 0–1. Pick a row." },
  { label: "INTELLIGENCE", title: "Intelligence", note: "Switch the period to see which partners are rising or cooling, with the trend behind it." },
];

function TrendChart({ trend }) {
  const all = [...trend.rising.series, ...trend.cooling.series];
  const min = Math.min(...all) - 4;
  const max = Math.max(...all) + 4;
  const w = 640;
  const h = 170;
  const line = (series) => series.map((v, i) => `${i ? "L" : "M"}${(12 + (i * (w - 24)) / (series.length - 1)).toFixed(1)} ${(h - 14 - ((v - min) / (max - min)) * (h - 28)).toFixed(1)}`).join(" ");
  return (
    <svg className="pd-trend" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Sample trend: ${trend.rising.name} rising, ${trend.cooling.name} cooling`}>
      {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="12" x2={w - 12} y1={h * f} y2={h * f} className="pd-trend-grid" />)}
      <path d={line(trend.rising.series)} className="pd-trend-line pd-trend-line--up" pathLength="1" />
      <path d={line(trend.cooling.series)} className="pd-trend-line pd-trend-line--down" pathLength="1" />
      {trend.labels.map((label, i) => <text key={label} x={12 + (i * (w - 24)) / (trend.labels.length - 1)} y={h - 1} textAnchor="middle">{label}</text>)}
    </svg>
  );
}

function Breakdown({ partner }) {
  const b = scoreBreakdown(partner);
  const sign = (n) => (n < 0 ? `−${Math.abs(n).toFixed(2)}` : `+${n.toFixed(2)}`);
  return (
    <div className="pd-breakdown">
      <div className="pd-breakdown-col">
        <span className="portal-card-label">TAG WEIGHTS</span>
        {b.tags.map(([tag, w]) => <p key={tag}><TagPill tag={tag} /><b>{sign(w)}</b></p>)}
        <p className="pd-breakdown-sub">subtotal <b>{b.tagTotal.toFixed(2)}</b></p>
      </div>
      <div className="pd-breakdown-col">
        <span className="portal-card-label">COUNTRY SCORE</span>
        <p><span>{partner.country}</span><b>+{b.country.toFixed(2)}</b></p>
      </div>
      <div className="pd-breakdown-col">
        <span className="portal-card-label">RECRUITMENT TYPE</span>
        {b.recruitment.map(([type, w]) => <p key={type}><span>{type}</span><b>+{w.toFixed(2)}</b></p>)}
      </div>
      <div className="pd-breakdown-total">
        <span>{b.total.toFixed(2)} ÷ {b.max.toFixed(2)} max</span>
        <strong>= {b.score.toFixed(2)}</strong>
      </div>
    </div>
  );
}

export default function PartnerDemo() {
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState({ country: [], tags: [], status: [] });
  const [expanded, setExpanded] = useState("ABC University");
  const [period, setPeriod] = useState("Weekly");
  // Only animate while the demo is on screen and the tab is visible.
  const [demoRef, active] = useInView();

  useEffect(() => { if (reducedMotion) setAutoPlay(false); }, [reducedMotion]);
  useEffect(() => {
    if (!autoPlay || !active) return undefined;
    const timer = window.setTimeout(() => setStage((s) => (s + 1) % STAGES.length), 6400);
    return () => window.clearTimeout(timer);
  }, [autoPlay, stage, active]);

  // Small within-stage sequences: pipeline lines, cache requests, a filter being applied.
  useEffect(() => {
    if (reducedMotion) { setStep(9); return undefined; }
    if (!active) return undefined;
    setStep(0);
    // Stops itself once the sequence is complete instead of ticking forever.
    const timer = window.setInterval(() => setStep((n) => { if (n >= 9) { window.clearInterval(timer); return n; } return n + 1; }), 560);
    return () => window.clearInterval(timer);
  }, [stage, reducedMotion, active]);

  useEffect(() => {
    if (stage !== 3 || !autoPlay) return;
    if (step === 2) setSelected({ country: ["United Kingdom", "Australia"], tags: [], status: [] });
    if (step === 5) setSelected({ country: ["United Kingdom", "Australia"], tags: [], status: ["Active"] });
  }, [stage, step, autoPlay]);

  const filtered = useMemo(() => PARTNERS.filter((p) =>
    (!selected.country.length || selected.country.includes(p.country))
    && (!selected.tags.length || selected.tags.some((t) => p.tags.includes(t)))
    && (!selected.status.length || selected.status.includes(p.status))), [selected]);
  const ranked = useMemo(() => [...PARTNERS].sort((a, b) => b.score - a.score), []);

  const go = (next) => {
    setAutoPlay(false);
    if (next === 3) setSelected({ country: [], tags: [], status: [] });
    setStage(next);
  };
  const toggle = (group, value) => {
    setAutoPlay(false);
    setSelected((s) => ({ ...s, [group]: s[group].includes(value) ? s[group].filter((v) => v !== value) : [...s[group], value] }));
  };
  const trend = TRENDS[period];

  return (
    <section ref={demoRef} className="section section--compact">
      <div className="container">
        <div className="workflow-board interactive-workflow pd-board">
          <div className="workflow-board-header">
            <div>
              <p className="eyebrow">How it works</p>
              <h2 className="section-title">From raw collections to a ranked partner list.</h2>
              <p>Sample run with fictional partners. Illustrative, no live data.</p>
            </div>
            <div className="workflow-board-meta"><span>SAMPLE RUN</span><span>FICTIONAL DATA</span><span>ILLUSTRATIVE</span></div>
          </div>

          <div className="workflow-tabs" role="group" aria-label="Dashboard stages">
            {STAGES.map((s, index) => (
              <button key={s.label} type="button" className={`workflow-tab${stage === index ? " workflow-tab--active" : ""}`} aria-pressed={stage === index} onClick={() => go(index)}>
                <span>{String(index + 1).padStart(2, "0")}</span>{s.label}
              </button>
            ))}
            <button className="workflow-replay" type="button" aria-pressed={!autoPlay} onClick={() => setAutoPlay((v) => !v)}>{autoPlay ? "pause" : "play"} run</button>
          </div>

          <div className="workflow-live-label"><span className="workflow-live-dot" /> Stage {String(stage + 1).padStart(2, "0")} · {STAGES[stage].title}</div>

          <div className="etl-canvas pd-canvas">
            <div className="etl-main">
              {stage === 0 && (
                <div className="pd-raw">
                  {RAW.map((c, i) => (
                    <article key={c.name} className="etl-panel pd-fade" style={{ animationDelay: `${i * 140}ms` }}>
                      <div className="workflow-panel-label">COLLECTION · {c.name.toUpperCase()}</div>
                      <pre className="pd-raw-rows">{c.rows.join("\n")}</pre>
                    </article>
                  ))}
                  <p className="pd-caption">Three separate collections. No agreed score, no quick filters, no trend view.</p>
                </div>
              )}

              {stage === 1 && (
                <div className="etl-split">
                  <article className="etl-panel">
                    <div className="workflow-panel-label">AGGREGATION PIPELINE · SKETCH</div>
                    <ol className="pd-pipeline">
                      {PIPELINE.map(([op, text], i) => <li key={op} className={step > i ? "is-in" : ""}><code>{op}</code><span>{text}</span></li>)}
                    </ol>
                  </article>
                  <article className="etl-panel">
                    <div className="workflow-panel-label">OUTPUT · ONE ROW PER PARTNER AND PERIOD</div>
                    <ul className="pd-summary">
                      {SUMMARY.map(([name, period, trendWord, courses], i) => (
                        <li key={name} className={step > PIPELINE.length + i - 1 ? "is-in" : ""}><strong>{name}</strong><span>{period}</span><span className={`pd-word pd-word--${trendWord}`}>{trendWord}</span><span>{courses}</span></li>
                      ))}
                    </ul>
                    <div className="pd-periods" aria-label="Views produced">{["weekly", "monthly", "quarterly"].map((p, i) => <span key={p} className={step > PIPELINE.length + 2 + i ? "is-on" : ""}>{p} view</span>)}</div>
                  </article>
                </div>
              )}

              {stage === 2 && (
                <article className="etl-panel">
                  <div className="workflow-panel-label">REQUESTS · DASHBOARD → API → REDIS</div>
                  <ol className="pd-cache">
                    <li className={step > 0 ? "is-in" : ""}>
                      <span className="pd-cache-who">First request</span>
                      <span className="pd-cache-steps"><em className="is-miss">cache miss</em><i aria-hidden="true">→</i><em>run aggregation</em><i aria-hidden="true">→</i><em className="is-store">store in Redis</em></span>
                    </li>
                    <li className={step > 2 ? "is-in" : ""}>
                      <span className="pd-cache-who">Every request after</span>
                      <span className="pd-cache-steps"><em className="is-hit">cache hit</em><i aria-hidden="true">→</i><em>served from Redis</em></span>
                    </li>
                  </ol>
                  <p className={`pd-cache-result${step > 4 ? " is-in" : ""}`}><span aria-hidden="true">⚡</span> Loads fast even with large data.</p>
                  <p className="pd-caption">Weekly, monthly and quarterly summaries are pre-computed and cached, so filtering does not re-run the heavy aggregation.</p>
                </article>
              )}

              {stage === 3 && (
                <article className="etl-panel">
                  <div className="pd-filter-groups">
                    {Object.entries(FILTERS).map(([group, values]) => (
                      <div key={group} className="pd-filter-group" role="group" aria-label={`Filter by ${group}`}>
                        <span className="portal-card-label">{group.toUpperCase()}</span>
                        <div>{values.map((v) => <button key={v} type="button" className={`pd-pill${selected[group].includes(v) ? " is-on" : ""}`} aria-pressed={selected[group].includes(v)} onClick={() => toggle(group, v)}>{v}</button>)}</div>
                      </div>
                    ))}
                  </div>
                  <div className="pd-filter-result">
                    <table className="pd-table">
                      <caption className="pd-count">{filtered.length} of {PARTNERS.length} sample partners</caption>
                      <thead><tr><th scope="col">Partner</th><th scope="col">Country</th><th scope="col">Status</th></tr></thead>
                      <tbody>
                        {filtered.map((p) => <tr key={p.name}><th scope="row">{p.name}</th><td>{p.country}</td><td>{p.status}</td></tr>)}
                        {!filtered.length && <tr><td colSpan={3} className="pd-empty">No sample partners match these filters.</td></tr>}
                      </tbody>
                    </table>
                    <div className="pd-chart" aria-label="Priority score for the filtered partners">
                      <span className="portal-card-label">PRIORITY SCORE · FILTERED</span>
                      {PARTNERS.map((p) => {
                        const on = filtered.includes(p);
                        return (
                          <div key={p.name} className={`pd-chart-row${on ? "" : " is-out"}`} aria-hidden={!on}>
                            <span>{p.name.split(" ")[0]}</span>
                            <span className="pd-bar"><i style={{ width: on ? `${p.score * 100}%` : "0%" }} /></span>
                            <b>{on ? p.score.toFixed(2) : ""}</b>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </article>
              )}

              {stage === 4 && (
                <article className="etl-panel">
                  <div className="workflow-panel-label">RANKED BY PRIORITY SCORE · FICTIONAL WEIGHTS</div>
                  <ul className="pd-ranked">
                    {ranked.map((p, i) => {
                      const open = expanded === p.name;
                      return (
                        <li key={p.name} className={open ? "is-open" : ""}>
                          <button type="button" aria-expanded={open} onClick={() => { setAutoPlay(false); setExpanded(open ? null : p.name); }}>
                            <span className="pd-rank">{i + 1}</span>
                            <strong>{p.name}</strong>
                            <span className="pd-tags">{p.tags.map((t) => <TagPill key={t} tag={t} />)}</span>
                            <span className="pd-score"><b>{p.score.toFixed(2)}</b><span className="pd-bar" aria-hidden="true"><i style={{ width: `${p.score * 100}%` }} /></span></span>
                          </button>
                          {open && <Breakdown partner={p} />}
                        </li>
                      );
                    })}
                  </ul>
                </article>
              )}

              {stage === 5 && (
                <article className="etl-panel">
                  <div className="pd-intel-head">
                    <div className="workflow-panel-label">PARTNER INTELLIGENCE · SAMPLE TREND</div>
                    <div className="portal-switch pd-period" role="group" aria-label="Period">
                      {Object.keys(TRENDS).map((p) => <button key={p} type="button" className={period === p ? "is-selected" : ""} aria-pressed={period === p} onClick={() => { setAutoPlay(false); setPeriod(p); }}>{p}</button>)}
                    </div>
                  </div>
                  <div className="pd-intel">
                    {[["rising", "▲ Rising", trend.rising], ["cooling", "▼ Cooling", trend.cooling]].map(([tone, label, item]) => (
                      <div key={tone} className={`pd-intel-card pd-intel-card--${tone}`}>
                        <span className="portal-card-label">{label.toUpperCase()}</span>
                        <strong>{item.name}</strong>
                        <svg className="pd-spark" viewBox="0 0 120 32" aria-hidden="true"><path key={period} d={sparkPath(item.series)} pathLength="1" /></svg>
                      </div>
                    ))}
                  </div>
                  <TrendChart key={period} trend={trend} />
                  <p className="pd-caption">Sample interest index for fictional partners. Lines: <span className="pd-key pd-key--up">rising</span> <span className="pd-key pd-key--down">cooling</span></p>
                </article>
              )}
            </div>
            <aside className="workflow-side-note" aria-live="polite">
              <span className="workflow-note-index">{String(stage + 1).padStart(2, "0")}</span>
              <strong>{STAGES[stage].title}</strong>
              <p>{STAGES[stage].note}</p>
            </aside>
          </div>

          <div className="workflow-board-footer"><span>Sample run with fictional partners. Illustrative, no live data.</span><span>click a stage to inspect it</span></div>
        </div>
      </div>
    </section>
  );
}
