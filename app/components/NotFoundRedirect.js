"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const SECONDS = 4;

// Counts down, then sends the visitor to the home page. The response itself stays a 404,
// so search engines still drop the dead address instead of indexing a copy of the home page.
export default function NotFoundRedirect() {
  const router = useRouter();
  const [left, setLeft] = useState(SECONDS);
  useEffect(() => {
    if (left <= 0) { router.replace("/"); return undefined; }
    const timer = window.setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left, router]);
  return <p className="not-found-count" aria-live="polite">Taking you to the home page in {left}s…</p>;
}
