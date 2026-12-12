"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "./hooks";
import { useInView } from "../useInView";

// Fictional portal and applicant. Shows how a run pauses for a person and resumes.
const STEPS = [
  { label: "FILL", status: "Running", tone: "run", note: "Automation fills the personal-details page from the transformed record.", log: ["Given name filled", "Date of birth filled", "Nationality filled"] },
  { label: "VERIFY", status: "Running", tone: "run", note: "The portal asks for a one-time code. Automation should not guess or bypass it.", log: ["OTP step detected"] },
  { label: "PAUSED", status: "Paused, waiting for a person", tone: "pause", note: "The run pauses and the overlay tells the person exactly what is needed.", log: ["Run paused · human checkpoint"] },
  { label: "PERSON", status: "Paused, waiting for a person", tone: "pause", note: "A person enters the code from the applicant’s inbox, then clicks Resume in the overlay.", log: ["Code entered by person", "Resume clicked"] },
  { label: "RESUMED", status: "Resumed", tone: "ok", note: "Verification passes and the same run picks up where it stopped.", log: ["Verification passed", "Run resumed"] },
  { label: "CONTINUE", status: "Running", tone: "run", note: "The workflow continues to the next configured page.", log: ["Education page filled", "Moved to next step"] },
];

const TIMES = ["10:14:02", "10:14:03", "10:14:04", "10:14:06", "10:14:11", "10:14:12", "10:14:13", "10:14:15", "10:14:17"];

export default function CheckpointDemo() {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [demoRef, active] = useInView();

  useEffect(() => { if (reducedMotion) setAutoPlay(false); }, [reducedMotion]);
  useEffect(() => {
    if (!autoPlay || !active) return undefined;
    const timer = window.setInterval(() => setStep((current) => (current + 1) % STEPS.length), 2600);
    return () => window.clearInterval(timer);
  }, [autoPlay, active]);

  const current = STEPS[step];
  const logLines = STEPS.slice(0, step + 1).flatMap((item) => item.log);
  const go = (next) => { setAutoPlay(false); setStep(Math.max(0, Math.min(STEPS.length - 1, next))); };

  return (
    <div ref={demoRef} className="checkpoint-demo">
      <div className="workflow-tabs" role="group" aria-label="Checkpoint demo steps">
        {STEPS.map((item, index) => (
          <button key={item.label} type="button" className={`workflow-tab${index === step ? " workflow-tab--active" : ""}`} aria-pressed={index === step} onClick={() => go(index)}>
            <span>{String(index + 1).padStart(2, "0")}</span>{item.label}
          </button>
        ))}
        <button className="workflow-replay" type="button" onClick={() => setAutoPlay((value) => !value)}>{autoPlay ? "pause" : "play"} demo</button>
      </div>

      <div className="checkpoint-layout">
        <div className="checkpoint-portal" aria-label="Fictional university portal">
          <div className="checkpoint-portal-bar"><i /><i /><i /><span>apply.abc-university.example</span></div>
          <div className="checkpoint-portal-body">
            <p className="checkpoint-portal-title">ABC University · Applicant portal</p>
            {step <= 0 || step >= 5 ? (
              <div className="checkpoint-fields">
                {(step >= 5 ? [["Previous school", "Lakeside Senior Secondary"], ["Graduation year", "2017"], ["Grade average", "86%"]] : [["Given name", "Anika"], ["Date of birth", "23/04/1998"], ["Nationality", "India"]]).map(([label, value]) => (
                  <label key={label}>{label}<span>{value}<b aria-hidden="true">✓</b></span></label>
                ))}
              </div>
            ) : (
              <div className="checkpoint-otp">
                <p>Enter the 6-digit code sent to a••••@example.com</p>
                <div className="checkpoint-otp-boxes" aria-hidden="true">
                  {"482913".split("").map((digit, index) => <span key={index} className={step >= 3 ? "is-filled" : ""}>{step >= 3 ? digit : ""}</span>)}
                </div>
                <span className={`checkpoint-verify${step >= 4 ? " is-done" : ""}`}>{step >= 4 ? "✓ Verified" : "Verify"}</span>
              </div>
            )}
            {(step === 2 || step === 3) && (
              <div className="checkpoint-overlay" role="note">
                <strong>Paused, waiting for a person</strong>
                <span>Enter the verification code, then click Resume.</span>
                <span className={`checkpoint-resume${step === 3 ? " is-ready" : ""}`} aria-hidden="true">▶ Resume</span>
              </div>
            )}
          </div>
        </div>

        <div className="checkpoint-side">
          <span className={`checkpoint-status checkpoint-status--${current.tone}`} role="status" aria-live="polite">{current.status}</span>
          <p className="checkpoint-note">{current.note}</p>
          <div className="workflow-log checkpoint-log">
            {logLines.map((line, index) => (
              <p key={`${line}-${index}`}><span>{TIMES[index] || ""}</span><b className={/paused|detected/i.test(line) ? "log-warning" : /resumed|passed|resume clicked/i.test(line) ? "log-retry" : "log-success"}>{/paused|detected/i.test(line) ? "!" : /resumed/i.test(line) ? "↻" : "✓"}</b> {line}</p>
            ))}
          </div>
          <div className="checkpoint-nav">
            <button type="button" className="button button--secondary" onClick={() => go(step - 1)} disabled={step === 0}>← Back</button>
            <button type="button" className="button" onClick={() => go(step + 1)} disabled={step === STEPS.length - 1}>Next step →</button>
          </div>
        </div>
      </div>
      <p className="wf-modal-foot">Fictional portal, applicant and code. The real system runs inside the user’s own Chrome session.</p>
    </div>
  );
}
