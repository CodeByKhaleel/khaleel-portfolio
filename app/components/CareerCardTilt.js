"use client";

import { useEffect } from "react";

export default function CareerCardTilt() {
  useEffect(() => {
    // Keep the career durations current: a missing data-to means "present".
    const now = new Date();
    const nowKey = now.getFullYear() * 12 + now.getMonth();
    const key = (value) => { const [y, m] = value.split("-").map(Number); return y * 12 + (m - 1); };
    document.querySelectorAll("[data-from]").forEach((el) => {
      const months = (el.dataset.to ? key(el.dataset.to) : nowKey) - key(el.dataset.from) + 1;
      if (months < 1) return;
      const years = Math.floor(months / 12), rest = months % 12;
      el.textContent = years ? `${years} yr${years > 1 ? "s" : ""}${rest ? ` ${rest} mo` : ""}` : `${months} month${months > 1 ? "s" : ""}`;
    });
    const motion = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const cards = Array.from(document.querySelectorAll("#main .career-flow .career-step"));
    const reset = (card) => {
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
      card.classList.remove("is-tilting");
    };
    const cleanups = cards.map((card) => {
      const move = (event) => {
        if (!motion.matches || event.pointerType === "touch") return;
        const bounds = card.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
        const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
        card.style.setProperty("--tilt-x", `${((0.5 - y) * 12).toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${((x - 0.5) * 12).toFixed(2)}deg`);
        card.classList.add("is-tilting");
      };
      const leave = () => reset(card);
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      card.addEventListener("pointercancel", leave);
      return () => { card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", leave); card.removeEventListener("pointercancel", leave); reset(card); };
    });
    const handlePreference = () => { if (!motion.matches) cards.forEach(reset); };
    motion.addEventListener("change", handlePreference);
    return () => { motion.removeEventListener("change", handlePreference); cleanups.forEach((cleanup) => cleanup()); };
  }, []);
  return null;
}
