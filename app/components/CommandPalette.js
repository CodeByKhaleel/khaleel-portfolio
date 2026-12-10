"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const RESUME = "/mohammed_khaleelullah_data_engineer.pdf";
const EMAIL = "mkhaleelullah01@gmail.com";

const ITEMS = [
  { group: "Go to", label: "Home", hint: "page", go: "/" },
  { group: "Go to", label: "Projects", hint: "page", go: "/projects/" },
  { group: "Go to", label: "Contact", hint: "section", go: "/#contact" },
  { group: "Go to", label: "Experience", hint: "section", go: "/#experience", keywords: "career roles" },
  { group: "Go to", label: "Selected work", hint: "section", go: "/#work" },
  { group: "Go to", label: "Query playground", hint: "section", go: "/#playground", keywords: "sql postgres mongodb" },
  { group: "Go to", label: "Approach", hint: "section", go: "/#approach" },
  { group: "Go to", label: "Recommendations", hint: "section", go: "/#recommendations" },
  { group: "Projects", label: "Repeatable Portal Workflows", hint: "case study", go: "/projects/repeatable-workflows/", keywords: "rpa playwright config" },
  { group: "Projects", label: "From university websites to a standardised course database", hint: "case study", go: "/projects/university-data-collection/", keywords: "scraping scrapy etl course intake university data collection playwright typescript" },
  { group: "Projects", label: "Education Partner Priority Dashboard", hint: "case study", go: "/projects/retail-operations-dashboard/", keywords: "hackathon analytics mongodb redis codex" },
  { group: "Projects", label: "Entry Requirement Monitoring", hint: "case study", go: "/projects/entry-requirement-monitoring/", keywords: "jira bots" },
  { group: "Projects", label: "Education Analytics Lakehouse", hint: "in progress", go: "/projects/education-analytics-lakehouse/", keywords: "databricks pyspark delta lake unity catalog medallion" },
  { group: "Actions", label: "View resume", hint: "opens PDF", action: "resume" },
  { group: "Actions", label: "Download resume", hint: "PDF", action: "download" },
  { group: "Actions", label: "Copy email address", hint: EMAIL, action: "copy" },
  { group: "Actions", label: "Open LinkedIn", hint: "external", href: "https://www.linkedin.com/in/mohammedkhaleelulah/" },
  { group: "Actions", label: "Open GitHub", hint: "external", href: "https://github.com/CodeByKhaleel" },
  { group: "Actions", label: "Switch theme", hint: "light / dark", action: "theme", keywords: "dark light mode" },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [note, setNote] = useState("");
  const inputRef = useRef(null);
  const returnFocus = useRef(null);
  const router = useRouter();
  const pathname = usePathname();

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return ITEMS.filter((item) => {
      const hay = `${item.label} ${item.group} ${item.hint || ""} ${item.keywords || ""}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [query]);

  useEffect(() => {
    function onKey(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-palette", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("open-command-palette", onOpen); };
  }, []);

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement;
      setQuery(""); setActive(0); setNote("");
      window.setTimeout(() => inputRef.current?.focus(), 0);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      returnFocus.current?.focus?.();
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => { setActive(0); }, [query]);
  useEffect(() => { setOpen(false); }, [pathname]);

  function navigate(go) {
    const [path, hash] = go.split("#");
    const onSamePage = (path || "/") === "/" && pathname === "/";
    if (hash && onSamePage) {
      setOpen(false);
      window.setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } else router.push(go);
  }

  async function choose(item) {
    if (!item) return;
    if (item.go) return navigate(item.go);
    if (item.href) { window.open(item.href, "_blank", "noopener,noreferrer"); return setOpen(false); }
    if (item.action === "resume") { window.open(`${BASE}${RESUME}`, "_blank", "noopener,noreferrer"); return setOpen(false); }
    if (item.action === "download") {
      const a = document.createElement("a");
      a.href = `${BASE}${RESUME}`; a.download = "mohammed_khaleelullah_data_engineer.pdf";
      document.body.appendChild(a); a.click(); a.remove();
      return setOpen(false);
    }
    if (item.action === "copy") {
      try { await navigator.clipboard.writeText(EMAIL); setNote("Email address copied"); } catch { setNote(`Copy failed - ${EMAIL}`); }
      return;
    }
    if (item.action === "theme") {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("portfolio-theme", next); } catch {}
      window.dispatchEvent(new StorageEvent("storage", { key: "portfolio-theme", newValue: next }));
      setOpen(false);
    }
  }

  function onKeyDown(event) {
    if (event.key === "Escape") { event.preventDefault(); setOpen(false); }
    else if (event.key === "ArrowDown") { event.preventDefault(); setActive((i) => Math.min(i + 1, results.length - 1)); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (event.key === "Enter") { event.preventDefault(); choose(results[active]); }
  }

  useEffect(() => { document.getElementById(`palette-opt-${active}`)?.scrollIntoView({ block: "nearest" }); }, [active]);

  if (!open) return null;
  let lastGroup = "";
  return (
    <div className="palette-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={onKeyDown}>
        <div className="palette-input-row">
          <span aria-hidden="true">⌕</span>
          <input ref={inputRef} className="palette-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search pages, projects and actions…" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={results.length ? `palette-opt-${active}` : undefined} autoComplete="off" spellCheck="false" />
          <kbd>Esc</kbd>
        </div>
        <ul className="palette-list" id="palette-list" role="listbox">
          {results.map((item, index) => {
            const header = item.group !== lastGroup ? item.group : null;
            lastGroup = item.group;
            return (
              <li key={item.label} role="presentation">
                {header && <p className="palette-group">{header}</p>}
                <button id={`palette-opt-${index}`} type="button" role="option" aria-selected={index === active} className={index === active ? "is-active" : undefined} onMouseMove={() => setActive(index)} onClick={() => choose(item)}>
                  <span>{item.label}</span><small>{item.hint}</small>
                </button>
              </li>
            );
          })}
          {!results.length && <li className="palette-empty">No matches for “{query}”.</li>}
        </ul>
        <p className="palette-foot" role="status" aria-live="polite">{note || "↑ ↓ to move · Enter to open · Esc to close"}</p>
      </div>
    </div>
  );
}
