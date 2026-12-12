"use client";

import { useEffect, useRef, useState } from "react";

// True while the element is near the screen and the tab is visible.
// Looping demos use it to stop their timers when nobody can see them.
export function useInView(rootMargin = "100px 0px") {
  const ref = useRef(null);
  const [onScreen, setOnScreen] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    const onVisibility = () => setPageVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    let observer;
    if (el && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin });
      observer.observe(el);
    }
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, [rootMargin]);

  return [ref, onScreen && pageVisible];
}
