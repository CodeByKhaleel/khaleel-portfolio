"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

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
    const sections = Array.from(document.querySelectorAll("main section")).filter((el) => !el.parentElement.closest("section") && !el.matches(".hero, .chapters"));
    document.documentElement.classList.add("has-bands");
    sections.forEach((el, i) => el.classList.toggle("section-band--alt", i % 2 === 1));
    return () => {
      document.documentElement.classList.remove("has-bands");
      sections.forEach((el) => el.classList.remove("section-band--alt"));
    };
  }, [pathname]);
  return null;
}

// Pauses looping CSS animations in sections that are off screen, so the browser stops repainting them.
export function OffscreenPause() {
  const pathname = usePathname();
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    // Top-level sections, plus the sections inside each project chapter on the home page.
    const sections = Array.from(document.querySelectorAll("main section")).filter((el) => {
      const outer = el.parentElement.closest("section");
      return !outer || outer.matches(".chapters");
    });
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("is-offscreen", !e.isIntersecting)), { rootMargin: "100px 0px" });
    sections.forEach((el) => io.observe(el));
    return () => { io.disconnect(); sections.forEach((el) => el.classList.remove("is-offscreen")); };
  }, [pathname]);
  return null;
}
