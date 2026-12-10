"use client";

import { useEffect, useRef, useState } from "react";

function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

const TILT_QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

// Subtle 3D tilt for cards. Off for touch, coarse pointers and reduced motion.
export function useTilt(maxDeg = 6) {
  const ref = useRef(null);
  useEffect(() => {
    const card = ref.current;
    if (!card) return undefined;
    const media = window.matchMedia(TILT_QUERY);
    const reset = () => {
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
      card.classList.remove("is-tilting");
    };
    const move = (event) => {
      if (!media.matches || event.pointerType !== "mouse") return;
      const bounds = card.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
      card.style.setProperty("--tilt-x", `${((0.5 - y) * 2 * maxDeg).toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${((x - 0.5) * 2 * maxDeg).toFixed(2)}deg`);
      card.classList.add("is-tilting");
    };
    const onChange = () => { if (!media.matches) reset(); };
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerleave", reset);
    card.addEventListener("pointercancel", reset);
    media.addEventListener("change", onChange);
    return () => {
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", reset);
      card.removeEventListener("pointercancel", reset);
      media.removeEventListener("change", onChange);
      reset();
    };
  }, [maxDeg]);
  return ref;
}
