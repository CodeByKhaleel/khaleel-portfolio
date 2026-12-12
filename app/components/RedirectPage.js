"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

// A page that has moved. On Vercel the permanent redirects in vercel.json answer these addresses before
// this ever renders; this page is the fallback for hosts without them (e.g. GitHub Pages). The meta
// refresh works without JavaScript, for crawlers; the router replace is instant for visitors.
export default function RedirectPage({ to, label }) {
  const router = useRouter();
  useEffect(() => { router.replace(to); }, [router, to]);
  return (
    <main id="main" className="section">
      <meta httpEquiv="refresh" content={`0; url=${BASE_PATH}${to}`} />
      <div className="container">
        <p className="lead">This page has moved. <Link className="text-link" href={to}>Go to {label} →</Link></p>
      </div>
    </main>
  );
}
