"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const items = [
  ["Home", "/"],
  ["Projects", "/projects/"],
  ["Contact", "/#contact"],
];

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() || "/";

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="logo" href="/" aria-label="Khaleel, home" onClick={() => setOpen(false)}>
          <span className="logo-ar" lang="ar" dir="rtl">خليل</span>
          <span className="logo-divider" aria-hidden="true" />
          <span className="logo-en">KHALEEL</span>
        </Link>
        <div className="nav-actions">
          <button className="palette-trigger" type="button" onClick={() => window.dispatchEvent(new Event("open-command-palette"))} aria-label="Open command palette (Ctrl K)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" /><path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            <span>Search</span><kbd>Ctrl K</kbd>
          </button>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={open}
            aria-controls="primary-navigation"
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen((value) => !value)}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {open ? <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /> : <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
            </svg>
          </button>
        </div>
        <nav className={`nav-links${open ? " is-open" : ""}`} id="primary-navigation" aria-label="Primary navigation">
          {items.map(([label, href]) => {
            const active = href === "/"
              ? pathname === "/"
              : href === "/projects/"
                ? pathname.startsWith("/projects/")
              : pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
