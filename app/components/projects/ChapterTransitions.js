"use client";

import { useEffect, useRef } from "react";

const clamp = (value) => Math.min(1, Math.max(0, value));

// Drives the open/close transition of the project chapters from scroll position.
// --open goes 0→1 as a chapter's top scrolls in; --close goes 0→1 as its bottom scrolls out.
// The surface is only transformed while a chapter is opening or closing, never while it is being read.
export default function ChapterTransitions({ children }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const chapters = Array.from(root.querySelectorAll("[data-chapter]"));
    const links = Array.from(root.querySelectorAll("[data-chapter-link]"));
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let frame = 0;
    let near = false;
    let active = -1;

    function update() {
      frame = 0;
      const vh = window.innerHeight;
      let current = -1;
      chapters.forEach((chapter, i) => {
        const rect = chapter.getBoundingClientRect();
        if (rect.top <= vh * 0.45 && rect.bottom > vh * 0.45) current = i;
        const open = motion.matches ? clamp((vh * 0.95 - rect.top) / (vh * 0.6)) : 1;
        const close = motion.matches ? clamp((vh * 0.8 - rect.bottom) / (vh * 0.55)) : 0;
        const moving = open < 1 || close > 0;
        chapter.classList.toggle("is-moving", moving);
        chapter.dataset.phase = close > 0 ? "close" : "open";
        if (moving) {
          chapter.style.setProperty("--open", open.toFixed(3));
          chapter.style.setProperty("--close", close.toFixed(3));
        }
        const read = clamp((vh * 0.45 - rect.top) / Math.max(1, rect.height));
        links[i]?.style.setProperty("--p", read.toFixed(3));
      });
      if (current !== active) {
        active = current;
        links.forEach((link, i) => {
          link.classList.toggle("is-active", i === current);
          if (i === current) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
        root.classList.toggle("has-active", current >= 0);
      }
    }

    const schedule = () => { if (near && !frame) frame = window.requestAnimationFrame(update); };
    const observer = new IntersectionObserver(([entry]) => { near = entry.isIntersecting; if (near) schedule(); }, { rootMargin: "100px 0px" });
    observer.observe(root);

    // Opening the page on a project link (/#slug, or a redirect from an old project page): the browser jumps
    // using placeholder heights for sections that have not rendered yet, and they settle afterwards. Re-align
    // to the project while the layout settles, and stop as soon as the visitor scrolls themselves.
    // The same happens for in-page jumps (the project switcher, "Next: …" links), so re-align on every hash change.
    const timers = [];
    const userEvents = ["wheel", "touchstart", "keydown"];
    const stopAligning = () => { timers.forEach((t) => window.clearTimeout(t)); timers.length = 0; };
    const alignToHash = () => {
      const target = window.location.hash && chapters.find((chapter) => `#${chapter.id}` === window.location.hash);
      if (!target) return;
      stopAligning();
      const align = () => target.scrollIntoView({ block: "start", behavior: "instant" });
      [0, 150, 400, 900, 1600].forEach((delay) => timers.push(window.setTimeout(align, delay)));
      userEvents.forEach((type) => window.addEventListener(type, stopAligning, { once: true, passive: true }));
    };
    alignToHash();
    window.addEventListener("hashchange", alignToHash);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      stopAligning();
      window.removeEventListener("hashchange", alignToHash);
      userEvents.forEach((type) => window.removeEventListener(type, stopAligning));
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <section ref={rootRef} className="chapters" id="projects">
      {children}
    </section>
  );
}
