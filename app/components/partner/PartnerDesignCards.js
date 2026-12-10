"use client";

import { useState } from "react";
import { ToolMark } from "../DataStudio";
import Modal from "../workflow/Modal";
import TiltCard from "../workflow/TiltCard";
import { COUNTRY_SCORES, PARTNERS, RECRUITMENT_SCORES, TAG_WEIGHTS, scoreBreakdown } from "./data";
import { TagPill } from "./ui";

const fmt = (n) => (n < 0 ? `−${Math.abs(n).toFixed(2)}` : n.toFixed(2));

function WorkedExample() {
  const partner = PARTNERS.find((p) => p.name === "Northbridge University");
  const b = scoreBreakdown(partner);
  return (
    <div className="pd-worked">
      <div className="pd-worked-weights">
        <div><span className="portal-card-label">TAG WEIGHTS</span><ul>{Object.entries(TAG_WEIGHTS).map(([tag, w]) => <li key={tag}><TagPill tag={tag} /><b>{fmt(w)}</b></li>)}</ul></div>
        <div><span className="portal-card-label">COUNTRY SCORE</span><ul>{Object.entries(COUNTRY_SCORES).map(([c, w]) => <li key={c}><span>{c}</span><b>{fmt(w)}</b></li>)}</ul></div>
        <div><span className="portal-card-label">RECRUITMENT TYPE</span><ul>{Object.entries(RECRUITMENT_SCORES).map(([r, w]) => <li key={r}><span>{r}</span><b>{fmt(w)}</b></li>)}<li className="pd-worked-cap"><span>capped at</span><b>0.50</b></li></ul></div>
      </div>
      <div className="pd-worked-calc">
        <p className="pd-worked-partner"><strong>{partner.name}</strong><span>{partner.country} · {partner.tags.join(", ")} · {partner.recruitment.join(" + ")}</span></p>
        <ol>
          <li><span>Tags</span><code>{b.tags.map(([, w]) => fmt(w)).join(" + ")}</code><b>{fmt(b.tagTotal)}</b></li>
          <li><span>Country</span><code>{partner.country}</code><b>{fmt(b.country)}</b></li>
          <li><span>Recruitment</span><code>{b.recruitment.map(([, w]) => fmt(w)).join(" + ")}</code><b>{fmt(b.recruitmentTotal)}</b></li>
          <li className="pd-worked-sum"><span>Total</span><code>highest possible {fmt(b.max)}</code><b>{fmt(b.total)}</b></li>
        </ol>
        <p className="pd-worked-result"><span>{fmt(b.total)} ÷ {fmt(b.max)}</span><strong>{fmt(b.score)}</strong></p>
      </div>
    </div>
  );
}

export default function PartnerDesignCards() {
  const [modal, setModal] = useState(null);
  const close = () => setModal(null);

  return (
    <section className="section">
      <div className="container">
        <div className="section-heading"><p className="eyebrow">Design choices</p><h2 className="section-title">What I built, and why.</h2></div>
        <div className="split-cards design-cards">
          <TiltCard>
            <div className="design-card-logos" aria-hidden="true"><ToolMark tool={{ glyph: "chart" }} /></div>
            <h3>Deciding what matters</h3>
            <p>I chose which signals to mine and how to turn them into a priority score, so partners are ranked the same way every time.</p>
            <div className="design-card-actions"><button type="button" className="button button--secondary" onClick={() => setModal("score")}>See worked example</button></div>
          </TiltCard>
          <TiltCard>
            <div className="design-card-logos" aria-label="Redis and MongoDB"><ToolMark tool={{ icon: "redis" }} /><ToolMark tool={{ icon: "mongodb" }} /></div>
            <h3>Fast with large data</h3>
            <p>The data volume made the dashboard slow, so I introduced Redis caching and pre-computed weekly, monthly and quarterly summaries.</p>
          </TiltCard>
          <TiltCard>
            <div className="design-card-logos" aria-label="OpenAI Codex"><ToolMark tool={{ icon: "openai" }} /></div>
            <h3>Directing an AI pair</h3>
            <p>I described the business problem, rules and fixes; OpenAI Codex wrote the code. My job was to specify, test the output against the real data and push back on what was wrong.</p>
          </TiltCard>
          <TiltCard>
            <div className="design-card-logos" aria-label="Firebase"><ToolMark tool={{ icon: "firebase" }} /></div>
            <h3>Secure by default</h3>
            <p>Firebase login, server-side session checks, rate limiting and security headers.</p>
          </TiltCard>
          <TiltCard className="design-card--wide">
            <div className="design-card-logos" aria-hidden="true"><ToolMark tool={{ glyph: "import" }} /></div>
            <h3>Used, then folded into the CRM</h3>
            <p>Used internally for about two months, updated along the way, then the same analytics were integrated into the internal CRM.</p>
          </TiltCard>
        </div>
      </div>

      <Modal open={modal === "score"} onClose={close} title="A worked priority score" kicker="Fictional partner · fictional weights" wide>
        <WorkedExample />
        <p className="wf-modal-foot">Tag weights + country score + recruitment-type score, divided by the highest possible total, so every partner lands between 0 and 1. Weights here are illustrative, not the real ones.</p>
      </Modal>
    </section>
  );
}
