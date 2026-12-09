"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Tap / keyboard / Escape / outside-click behaviour for the server-rendered
// `.metric-info-wrap` tooltips. Hover and focus are handled in CSS.
export default function MetricTooltips() {
  const pathname = usePathname();

  useEffect(() => {
    const wraps = () => Array.from(document.querySelectorAll(".metric-info-wrap"));

    function place(wrap) {
      const tip = wrap.querySelector(".metric-tooltip");
      if (!tip) return;
      wrap.style.removeProperty("--tip-shift");
      const rect = tip.getBoundingClientRect();
      const margin = 12;
      let shift = 0;
      if (rect.left < margin) shift = margin - rect.left;
      else if (rect.right > window.innerWidth - margin) shift = window.innerWidth - margin - rect.right;
      wrap.style.setProperty("--tip-shift", `${shift}px`);
    }

    function setOpen(wrap, open) {
      wrap.classList.toggle("is-open", open);
      wrap.querySelector(".metric-info")?.setAttribute("aria-expanded", String(open));
      if (open) place(wrap);
    }

    function closeAll(except) {
      wraps().forEach((wrap) => { if (wrap !== except) setOpen(wrap, false); });
    }

    function onClick(event) {
      const wrap = event.target.closest?.(".metric-info-wrap");
      closeAll(wrap);
      if (wrap && event.target.closest(".metric-info")) setOpen(wrap, !wrap.classList.contains("is-open"));
    }
    function onKeyDown(event) {
      if (event.key !== "Escape") return;
      const open = wraps().find((wrap) => wrap.classList.contains("is-open"));
      closeAll();
      if (open) open.querySelector(".metric-info")?.focus();
    }
    function onHoverFocus(event) {
      const wrap = event.target.closest?.(".metric-info-wrap");
      if (wrap) place(wrap);
    }

    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mouseover", onHoverFocus);
    document.addEventListener("focusin", onHoverFocus);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mouseover", onHoverFocus);
      document.removeEventListener("focusin", onHoverFocus);
    };
  }, [pathname]);

  return null;
}
