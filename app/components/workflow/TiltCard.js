"use client";

import { useTilt } from "./hooks";

// Detail card with the subtle hover tilt (off for touch and reduced motion).
export default function TiltCard({ className = "", children }) {
  const ref = useTilt(6);
  return <article ref={ref} className={`detail-card tilt-card ${className}`}>{children}</article>;
}
