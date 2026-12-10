"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TOOL_ICONS } from "./toolIcons";

const STACK = [
  { name: "Python", icon: "python" }, { name: "TypeScript", icon: "typescript" }, { name: "Playwright", icon: "playwright" },
  { name: "Scrapy", icon: "scrapy" }, { name: "Node.js", icon: "nodedotjs" }, { name: "MongoDB", icon: "mongodb" }, { name: "Jira", icon: "jira" },
  { name: "Claude", icon: "claude" }, { name: "Codex", icon: "openai" }, { name: "Gemini", icon: "googlegemini" }, { name: "Antigravity", img: "antigravity" }, { name: "OpenCode", icon: "opencode" }, { name: "Hermes", icon: "hermes" }, { name: "OpenClaw", img: "openclaw" },
  { name: "ETL", glyph: "etl" }, { name: "Data quality", glyph: "check" }, { name: "CRM imports", glyph: "import" },
];

// Neutral outline glyphs for the items that have no brand logo.
const GLYPHS = {
  etl: <path d="M4 7h10M10 3l4 4-4 4M20 17H10M14 13l-4 4 4 4" />,
  json: <path d="M9 4C6.5 4 7 7 7 9s-1 3-3 3c2 0 3 1 3 3s-.5 5 2 5M15 4c2.5 0 2 3 2 5s1 3 3 3c-2 0-3 1-3 3s.5 5-2 5" />,
  ai: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />,
  bot: <path d="M12 3v3M6 8h12a2 2 0 012 2v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7a2 2 0 012-2zM9 13v1M15 13v1M9 17h6" />,
  check: <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.500-7-10V6l7-3zM8.500 12l2.500 2.500L15.500 10" />,
  import: <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  clock: <path d="M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2" />,
  sheet: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
  delta: <path d="M12 4L3.5 19h17L12 4zM12 10l-3.2 5.5h6.4L12 10z" />,
  catalog: <path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />,
  sql: <path d="M4 5h16v14H4zM4 10h16M9 10v9M8 7.5h.01" />,
};

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function ToolMark({ tool }) {
  if (tool.img) return <img className="tool-mark tool-mark--img" src={`${BASE_PATH}/tool-icons/${tool.img}.svg`} alt="" width="24" height="24" loading="lazy" />;
  if (tool.icon && TOOL_ICONS[tool.icon].markup) return <svg className="tool-mark" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true" dangerouslySetInnerHTML={{ __html: TOOL_ICONS[tool.icon].markup }} />;
  if (tool.icon) {
    const icon = TOOL_ICONS[tool.icon];
    const parts = icon.parts || [icon];
    return <svg className="tool-mark" viewBox="0 0 24 24" aria-hidden="true">{parts.map((part, i) => <path key={i} d={part.path} fill={part.color} />)}</svg>;
  }
  return <svg className="tool-mark tool-mark--glyph" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{GLYPHS[tool.glyph]}</g></svg>;
}

export function StackTicker() {
  const items = [...STACK, ...STACK];
  return (
    <section className="stack-ticker" aria-label="Tools I work with">
      <div className="stack-track">
        {items.map((tool, i) => <span key={`${tool.name}-${i}`} aria-hidden={i >= STACK.length || undefined}><ToolMark tool={tool} />{tool.name}</span>)}
      </div>
    </section>
  );
}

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

const CARDS = [
  { tag: "Professional work", title: "Repeatable Portal Workflows", badge: "94.6% success rate", text: "A configuration-driven workflow that now covers {{portalCount}} universities without a new bot per site.", stack: [{ name: "Python", icon: "python" }, { name: "TypeScript", icon: "typescript" }, { name: "Playwright", icon: "playwright" }, { name: "JSON config", glyph: "json" }, { name: "MongoDB", icon: "mongodb" }], href: "/projects/repeatable-workflows/", wide: true, stats: [["{{portalCount}}", "universities"], ["4,907", "applications"], ["343h 11m", "runtime"]] },
  { tag: "Data collection", title: "From university websites to a standardised course database", badge: "37 scripts created", text: "Source-specific scripts feeding shared normalizers, with quality control before CRM import.", stack: [{ name: "TypeScript", icon: "typescript" }, { name: "Playwright", icon: "playwright" }, { name: "Scrapy", icon: "scrapy" }, { name: "MongoDB", icon: "mongodb" }], href: "/projects/university-data-collection/", stats: [["37", "scripts"], ["72", "universities"]] },
  { tag: "Analytics · AI-assisted build", title: "Education Partner Priority Dashboard", badge: "Won internal hackathon", text: "A dashboard that mines existing partner, course and search-interest data to rank education partners by priority and show what is changing week to week. Won an internal hackathon.", stack: [{ name: "TypeScript", icon: "typescript" }, { name: "MongoDB", icon: "mongodb" }, { name: "Redis", icon: "redis" }, { name: "Codex", icon: "openai" }], href: "/projects/retail-operations-dashboard/", stats: [["1st", "of 3 entries"], ["CRM", "analytics integrated later"]] },
  { tag: "Professional contribution", title: "Entry Requirement Monitoring", badge: "Scheduled checkpoints", text: "A Jira-driven bot that compares university updates with existing records and routes the next action.", stack: [{ name: "Python", icon: "python" }, { name: "Jira", icon: "jira" }, { name: "Scheduled bots", glyph: "bot" }, { name: "MongoDB", icon: "mongodb" }], href: "/projects/entry-requirement-monitoring/", stats: [["Jira", "ticket checkpoint"], ["Daily", "checks"]] },
];

export function ProjectShowcase({ portalCount }) {
  const fill = (value) => value.replaceAll("{{portalCount}}", String(portalCount));
  return (
    <section className="section section--compact" id="work">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Selected work</p>
          <h2 className="section-title">Four problems, four pipelines.</h2>
          <p className="lead">The headline result of each project. Open one for the problem, the decisions, and my contribution.</p>
        </div>
        <div className="showcase-grid">
          {CARDS.map((c) => (
            <Link key={c.title} href={c.href} className={`showcase-card${c.wide ? " showcase-card--wide" : ""}`}>
              <div className="showcase-top"><span className="mono-label">{c.tag}</span><span className="showcase-badge">{c.badge}</span></div>
              <h3>{c.title}</h3>
              <p>{fill(c.text)}</p>
              <dl className="showcase-stats">{c.stats.map(([v, l]) => <div key={l}><dt>{l}</dt><dd>{fill(v)}</dd></div>)}</dl>
              <div className="showcase-foot"><div className="showcase-tech"><span className="showcase-tech-label">Tech stack used</span><span className="showcase-tech-icons">{c.stack.map((tool) => <span key={tool.name} className="showcase-tech-icon" title={tool.name}><ToolMark tool={tool} /><span className="sr-only">{tool.name}</span></span>)}</span></div><span className="showcase-arrow" aria-hidden="true">→</span></div>
            </Link>
          ))}
        </div>
        <Link className="text-link all-projects-link" href="/projects/">Explore all projects →</Link>
      </div>
    </section>
  );
}

export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const els = Array.from(document.querySelectorAll("main .section, main .featured-card, .approach-step, .recommendation-card, .showcase-card"));
    document.documentElement.classList.add("reveal-ready");
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    els.forEach((el, i) => { el.setAttribute("data-reveal", ""); io.observe(el); });
    return () => { io.disconnect(); document.documentElement.classList.remove("reveal-ready"); els.forEach((el) => el.removeAttribute("data-reveal")); };
  }, []);
  return null;
}

// Alternating full-width gradient bands (home + projects): sections are split by tone, not by outlines.
export function SectionBands() {
  const pathname = usePathname();
  useEffect(() => {
    const path = pathname.replace(/\/$/, "") || "/";
    if (path !== "/" && path !== "/projects") return;
    const sections = Array.from(document.querySelectorAll("main section")).filter((el) => !el.parentElement.closest("section") && !el.matches(".hero, .stack-ticker"));
    document.documentElement.classList.add("has-bands");
    sections.forEach((el, i) => el.classList.toggle("section-band--alt", i % 2 === 1));
    return () => {
      document.documentElement.classList.remove("has-bands");
      sections.forEach((el) => el.classList.remove("section-band--alt"));
    };
  }, [pathname]);
  return null;
}
