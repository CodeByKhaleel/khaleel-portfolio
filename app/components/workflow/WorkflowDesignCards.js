"use client";

import { useRef, useState } from "react";
import { ToolMark } from "../DataStudio";
import { useTilt } from "./hooks";
import Modal from "./Modal";
import CheckpointDemo from "./CheckpointDemo";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

// Fictional values only. Shows the shape of the transformation, not real data.
const EXAMPLE_ROWS = [
  { field: "full_name", raw: "  priya   NAIR ", clean: "Priya Nair", rule: "trim, collapse spaces, title case" },
  { field: "date_of_birth", raw: "1999-11-02T00:00:00Z", clean: "02/11/1999", rule: "portal date format DD/MM/YYYY" },
  { field: "country", raw: "AE", clean: "United Arab Emirates", rule: "ISO code → portal’s country list" },
  { field: "phone", raw: "00971-50-123-4567", clean: "+971 50 123 4567", rule: "international format" },
  { field: "english_test_taken", raw: "Y", clean: "Yes", rule: "yes/no → portal option" },
  { field: "has_visa_refusal", raw: "false", clean: "No", rule: "boolean → portal option" },
  { field: "passport_number", raw: "(empty)", clean: "Missing, surfaced before the run", rule: "required by this portal", missing: true },
];

function TiltCard({ className = "", children }) {
  const ref = useTilt(6);
  return <article ref={ref} className={`detail-card tilt-card ${className}`}>{children}</article>;
}

function DataFlowAnimation() {
  return (
    <div className="prep-flow" aria-hidden="true">
      <div className="prep-node prep-node--source"><ToolMark tool={{ icon: "mongodb" }} /><span>MongoDB</span></div>
      <div className="prep-track"><i /><i /><i /></div>
      <div className="prep-node prep-node--python"><ToolMark tool={{ icon: "python" }} /><span>transform</span></div>
      <div className="prep-track"><i /><i /><i /></div>
      <div className="prep-node prep-node--saved"><span className="prep-saved-label">saved application</span><code>dob 23/04/1998 ✓</code><code>country India ✓</code></div>
    </div>
  );
}

function VideoModal({ open, onClose }) {
  const videoRef = useRef(null);
  // Pause and rewind before the dialog unmounts, so reopening starts from the beginning.
  const handleClose = () => {
    const video = videoRef.current;
    if (video) { video.pause(); video.currentTime = 0; }
    onClose();
  };
  return (
    <Modal open={open} onClose={handleClose} title="Human checkpoint demo" kicker="Demo recreation with sample data" wide>
      <video ref={videoRef} className="wf-video" src={`${BASE_PATH}/media/demo.mp4`} poster={`${BASE_PATH}/media/poster.jpg`} controls muted playsInline preload="none" data-autofocus>
        Your browser does not support embedded video.
      </video>
      <p className="wf-modal-foot">Demo recreation with sample data. No real student or portal data is shown.</p>
    </Modal>
  );
}

export default function WorkflowDesignCards({ hasVideo = false }) {
  const [modal, setModal] = useState(null);
  const close = () => setModal(null);

  return (
    <section className="section">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">Design choices</p><h2 className="section-title">What I built, and why.</h2></div>
        <div className="split-cards design-cards">
          <TiltCard className="design-card--prep">
            <div className="design-card-logos" aria-label="Python and MongoDB"><ToolMark tool={{ icon: "python" }} /><ToolMark tool={{ icon: "mongodb" }} /></div>
            <h3>Prepare data before the run</h3>
            <p>A Python preparation step reshapes CRM names, dates, country codes, phone numbers, and yes/no values from MongoDB into portal-ready values. Missing fields are surfaced before the browser starts.</p>
            <DataFlowAnimation />
            <div className="design-card-actions"><button type="button" className="button button--secondary" onClick={() => setModal("example")}>See example</button></div>
          </TiltCard>
          <TiltCard>
            <h3>Let the page determine the branch</h3>
            <p>Configuration rules check what is actually present on the page, follow relevant answers, and skip questions that do not apply. This lets one workflow cover multiple form paths.</p>
          </TiltCard>
          <TiltCard>
            <h3>Design for human checkpoints</h3>
            <p>My manager proposed human involvement for verification steps. I implemented the handoff so a person can complete an OTP or CAPTCHA and the workflow can continue afterward.</p>
            <div className="design-card-actions">
              <button type="button" className="button button--secondary" onClick={() => setModal("checkpoint")}>See demo</button>
              {hasVideo && <button type="button" className="button button--secondary" onClick={() => setModal("video")}>Watch demo</button>}
            </div>
          </TiltCard>
          <TiltCard>
            <h3>Make run status clear</h3>
            <p>Retries handle temporary slow-page conditions, while clear run-status categories guide the next step for configuration, portal, connection, and human-checkpoint events.</p>
          </TiltCard>
          <TiltCard className="design-card--wide">
            <div className="design-card-logos" aria-label="Playwright"><ToolMark tool={{ icon: "playwright" }} /></div>
            <h3>Make automation faster and more reliable</h3>
            <p>I improved the Playwright automation’s speed, built error handling, added features, and added a configurable human-like interaction mode to reduce bot blocks.</p>
          </TiltCard>
        </div>
      </div>

      <Modal open={modal === "example"} onClose={close} title="Before and after: one record, made portal-ready" kicker="Prepare data · fictional sample" wide>
        <div className="wf-table-wrap">
          <table className="wf-table">
            <caption className="sr-only">Raw values from MongoDB and the portal-ready values after transformation</caption>
            <thead><tr><th scope="col">Field</th><th scope="col">In MongoDB</th><th scope="col">Portal-ready</th><th scope="col">Rule</th></tr></thead>
            <tbody>
              {EXAMPLE_ROWS.map((row) => (
                <tr key={row.field} className={row.missing ? "is-missing" : undefined}>
                  <th scope="row"><code>{row.field}</code></th>
                  <td><code>{row.raw}</code></td>
                  <td>{row.missing ? <strong>⚠ {row.clean}</strong> : <code>{row.clean}</code>}</td>
                  <td>{row.rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="wf-modal-foot">Fictional applicant. A missing required field is reported before the browser opens the portal.</p>
      </Modal>

      <Modal open={modal === "checkpoint"} onClose={close} title="A run that pauses for a person, then resumes" kicker="Human checkpoint · step-through" wide>
        <CheckpointDemo />
      </Modal>

      {hasVideo && <VideoModal open={modal === "video"} onClose={close} />}
    </section>
  );
}
