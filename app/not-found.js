import Link from "next/link";
import NotFoundRedirect from "./components/NotFoundRedirect";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="section not-found">
      <div className="container">
        <p className="eyebrow">404</p>
        <h1 className="section-title">This page doesn’t exist.</h1>
        <p className="lead">It may have moved: projects, experience and contact details are all on the home page now.</p>
        <div className="button-row">
          <Link className="button" href="/">Go to the home page</Link>
          <Link className="button button--secondary" href="/#projects">See projects</Link>
        </div>
        <NotFoundRedirect />
      </div>
    </main>
  );
}
