"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "./workflow/hooks";
import { useInView } from "./useInView";

// Fictional sample record. `raw` is how the value sits in MongoDB, `value` is what
// the portal expects after transformation, `label` is the portal's field.
const variants = {
  A: {
    name: "Portal A",
    fields: [
      { key: "first_name", raw: "anika", label: "Given name", value: "Anika" },
      { key: "last_name", raw: "SHARMA", label: "Family name", value: "Sharma" },
      { key: "dob", raw: "1998-04-23", label: "Date of birth", value: "23/04/1998" },
      { key: "country", raw: "IN", label: "Country", value: "India" },
    ],
  },
  B: {
    name: "Portal B",
    fields: [
      { key: "first_name", raw: "anika", label: "First name", value: "Anika" },
      { key: "last_name", raw: "SHARMA", label: "Last name", value: "Sharma" },
      { key: "dob", raw: "1998-04-23", label: "Birth date", value: "04/23/1998" },
      { key: "country", raw: "IN", label: "Nationality", value: "IND" },
    ],
  },
};

export default function WorkflowHero({ portalCount }) {
  const reducedMotion = useReducedMotion();
  const [heroRef, active] = useInView();
  const [portal, setPortal] = useState("A");
  const [activeField, setActiveField] = useState(0);
  const [values, setValues] = useState(() => variants.A.fields.map(() => ""));
  const [submitted, setSubmitted] = useState(false);
  const fields = variants[portal].fields;

  useEffect(() => {
    if (activeField >= fields.length || submitted) return undefined;
    if (reducedMotion) {
      setValues(fields.map((item) => item.value));
      setActiveField(fields.length);
      return undefined;
    }
    if (!active) return undefined;
    const field = fields[activeField];
    let character = 0;
    let nextTimer;
    const typeTimer = window.setInterval(() => {
      character += 1;
      setValues((current) => current.map((value, index) => index === activeField ? field.value.slice(0, character) : value));
      if (character >= field.value.length) {
        window.clearInterval(typeTimer);
        nextTimer = window.setTimeout(() => setActiveField((index) => index + 1), 260);
      }
    }, 34);
    return () => {
      window.clearInterval(typeTimer);
      window.clearTimeout(nextTimer);
    };
  }, [activeField, fields, submitted, reducedMotion, active]);

  useEffect(() => {
    if (activeField !== fields.length || submitted) return undefined;
    const timer = window.setTimeout(() => setSubmitted(true), 550);
    return () => window.clearTimeout(timer);
  }, [activeField, fields.length, submitted]);

  useEffect(() => {
    if (!submitted || reducedMotion || !active) return undefined;
    const replayTimer = window.setTimeout(() => {
      setValues(fields.map(() => ""));
      setActiveField(0);
      setSubmitted(false);
    }, 2200);
    return () => window.clearTimeout(replayTimer);
  }, [fields, submitted, reducedMotion, active]);

  function choosePortal(nextPortal) {
    setPortal(nextPortal);
    setActiveField(0);
    setSubmitted(false);
    setValues(variants[nextPortal].fields.map(() => ""));
  }

  return (
    <section ref={heroRef} className="page-hero workflow-hero">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb"><a data-route="/projects/" href="/projects/">Projects</a><span aria-hidden="true">/</span><span>Professional work</span></nav>
        <div className="workflow-hero-grid">
          <div className="workflow-hero-copy">
            <p className="eyebrow">Data transformation · Browser automation · Human-in-the-loop</p>
            <h1>Turning Repetitive Submissions into Repeatable Workflows</h1>
            <p className="lead">Student records are pulled from CRM data in MongoDB, transformed into each portal’s required format, and filled into university portals through a Chrome extension. A person steps in only for verification like OTP or CAPTCHA.</p>
            <div className="meta-strip"><span className="meta-chip"><strong>My role</strong> Data pipelines, config model, Playwright automation</span><span className="meta-chip"><strong>Scale</strong> {portalCount} universities</span><span className="meta-chip"><strong>Team</strong> Cross-functional</span></div>
          </div>

          <div className="portal-demo" aria-label="Interactive sample of configuration filling a portal form">
            <div className="portal-demo-head"><div><span className="portal-demo-kicker">CONFIG-DRIVEN RPA · SAMPLE</span><strong>{variants[portal].name} submission</strong></div><span className={`portal-demo-status${submitted ? " portal-demo-status--done" : ""}`}>{submitted ? "COMPLETE" : activeField >= fields.length ? "SUBMITTING" : "FILLING"}</span></div>
            <div className="portal-switch" role="group" aria-label="Choose sample portal">
              {Object.keys(variants).map((key) => <button type="button" key={key} className={portal === key ? "is-selected" : ""} onClick={() => choosePortal(key)}>{variants[key].name}</button>)}
            </div>
            <div className="portal-demo-body">
              <div className="portal-config-card">
                <div className="portal-card-label">MONGODB → TRANSFORM → FIELD</div>
                {fields.map((field, index) => (
                  <div className={`portal-map-row${index <= activeField ? " portal-map-row--active" : ""}`} key={field.key}>
                    <span>{field.key}: {field.raw}</span>
                    <em><i aria-hidden="true">→</i> {field.value}</em>
                    <b><i aria-hidden="true">→</i> {field.label}</b>
                  </div>
                ))}
                <div className="portal-config-foot"><i /> same record · portal config</div>
              </div>
              <div className="portal-form-card">
                <div className="portal-card-label">APPLICATION FORM <span>{String(Math.min(activeField + 1, fields.length)).padStart(2, "0")} / {fields.length}</span></div>
                {fields.map((field, index) => <label className={`portal-input-row${index < activeField ? " portal-input-row--done" : ""}`} key={field.key}>{field.label}<span>{values[index] || ""}{index === activeField && !submitted && <i className="typing-caret" aria-hidden="true" />}{index < activeField && <b aria-label="Filled">✓</b>}</span></label>)}
                <button type="button" className={`portal-submit${submitted ? " portal-submit--done" : activeField >= fields.length ? " portal-submit--pending" : ""}`} disabled={!submitted} onClick={() => {}}>{submitted ? "✓ Submitted" : activeField >= fields.length ? "Submitting…" : "Submit application"}</button>
              </div>
            </div>
            <p className="portal-demo-caption">Fictional sample. Switch portals: the same MongoDB record is transformed into each portal’s field names and formats.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
