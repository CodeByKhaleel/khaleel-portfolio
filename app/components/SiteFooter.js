import Link from "next/link";

// Evaluated at build time: the footer shows the month of the latest deploy.
const lastUpdated = new Date().toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <span>© {new Date().getFullYear()} Khaleelullah <span className="footer-updated">· Last updated {lastUpdated}</span></span>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link href="/#projects">Projects</Link>
          <Link href="/#contact">Contact</Link>
          <a href="https://www.linkedin.com/in/mohammedkhaleelulah/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
        </nav>
      </div>
    </footer>
  );
}
