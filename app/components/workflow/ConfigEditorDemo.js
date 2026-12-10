"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "./hooks";
import { JsonBlock } from "./jsonHighlight";

// A mock of the internal onboarding UI. Every university, URL, XPath and person here
// is fictional; only the shape of the editor and of the stored config is real.
const UNIVERSITIES = [
  { name: "Northbridge University", ref: "northbridge-university", url: "https://apply.northbridge.example/portal/", sub: "Live", active: true },
  { name: "Lakeview College of Arts", ref: "lakeview-college-of-arts", url: "https://lakeview.example/apply/", sub: "Live", active: true },
  { name: "Harbourside Institute of Technology", ref: "harbourside-institute", url: "https://admissions.harbourside.example/", sub: "Testing", active: true },
  { name: "St. Aldric University", ref: "st-aldric-university", url: "https://portal.staldric.example/", sub: "Live", active: true },
  { name: "Westmoor Business School", ref: "westmoor-business-school", url: "https://westmoor.example/applicant/", sub: "Draft", active: false },
];

const HANDLERS = {
  type: "Type (text input)",
  select: "Select (dropdown)",
  click_dropdown: "Click dropdown",
  click: "Click",
  yes_no: "Yes/No (boolean)",
  radio: "Radio group",
  multi_xpath: "Multi-XPath choice",
  datepicker: "Datepicker",
  typeahead: "Typeahead",
  wait: "Wait",
  manual: "Manual (pause)",
};
const QUICK_ACTIONS = ["type", "select", "click_dropdown", "click", "yes_no", "radio", "multi_xpath", "datepicker", "wait", "manual"];
const DATE_FORMATS = ["None (use raw value)", "DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"];

function makeConfig(uni) {
  return {
    status: uni.active ? "active" : "inactive",
    sub_status: uni.sub.toLowerCase(),
    ref: uni.ref,
    university_name: uni.name,
    start_url: uni.url,
    startup: { enabled: false },
    verification_pause: { enabled: true },
    sections: [
      {
        name: "Basic Information",
        validator: "//h5[normalize-space()='Basic Information']",
        may_be_unavailable: false,
        continue_xpath: "//button[text()='Save and continue']",
        steps: [
          { field: "First Name", handler: "type", xpath: "//input[@name='firstName']", source: "transform.name.firstName", overlay_label: "First name", required: true, date_format: "" },
          { field: "Last Name", handler: "type", xpath: "//input[@name='lastName']", source: "transform.name.lastName", overlay_label: "Last name", required: true, date_format: "" },
          { field: "Date of Birth", handler: "datepicker", xpath: "//input[@id='dob']", source: "transform.dob", overlay_label: "Date of birth", required: true, date_format: "DD/MM/YYYY" },
          { field: "Country", handler: "typeahead", xpath: "//input[@id='country']", source: "transform.address.country", overlay_label: "Country", required: true, date_format: "" },
          { field: "Email Address", handler: "type", xpath: "//input[@type='email']", source: "transform.contact.email", overlay_label: "Email", required: true, date_format: "" },
          { field: "Confirm consent", handler: "manual", xpath: "//label[contains(.,'I agree')]", source: "", overlay_label: "Tick the consent box, then click Resume", required: true, date_format: "" },
        ],
      },
      {
        name: "Select your programme",
        validator: "//h3[contains(.,'Select your programme')]",
        may_be_unavailable: false,
        continue_xpath: "//button[text()='Next']",
        steps: [
          { field: "Study level", handler: "select", xpath: "//select[@id='level']", source: "transform.course.level", overlay_label: "Study level", required: true, date_format: "" },
          { field: "Programme", handler: "typeahead", xpath: "//input[@id='programme']", source: "transform.course.name", overlay_label: "Programme", required: true, date_format: "" },
          { field: "Intake", handler: "click_dropdown", xpath: "//div[@id='intake']", source: "transform.course.intake", overlay_label: "Intake", required: true, date_format: "" },
        ],
      },
      {
        name: "Visa history",
        validator: "//h3[contains(.,'Visa history')]",
        may_be_unavailable: true,
        continue_xpath: "//button[text()='Save and continue']",
        steps: [
          { field: "Refused a visa before?", handler: "yes_no", xpath: "//fieldset[@id='refusal']", source: "transform.visa.refused", overlay_label: "Visa refusal", required: true, date_format: "" },
          { field: "Refusal details", handler: "type", xpath: "//textarea[@id='refusal-details']", source: "transform.visa.details", overlay_label: "Refusal details", required: false, date_format: "" },
        ],
      },
    ],
  };
}

const STAGES = [
  { label: "UNIVERSITIES", note: "Every onboarded university is a row: status, sub-status, start URL and who changed it last." },
  { label: "EDIT", note: "Opening a row shows its configuration as an ordered pipeline of page sections." },
  { label: "SECTION", note: "A section is recognised by a validator XPath. It can be marked as possibly unavailable, so one workflow covers several form paths." },
  { label: "STEP", note: "Each step is a field: an XPath, an action handler and a transform path into the prepared record. Try editing it." },
  { label: "JSON", note: "The same configuration, as stored. Edits in the workflow editor show up here." },
];

function Toggle({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`cfg-toggle${on ? " is-on" : ""}`} onClick={() => onChange(!on)}><i /></button>
  );
}

export default function ConfigEditorDemo({ portalCount }) {
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [uniIndex, setUniIndex] = useState(0);
  const [configs, setConfigs] = useState(() => UNIVERSITIES.map(makeConfig));
  const [view, setView] = useState("list");
  const [mode, setMode] = useState("editor");
  const [expanded, setExpanded] = useState(null);
  const [selected, setSelected] = useState(null);
  const [saved, setSaved] = useState(true);
  const [updatedBy, setUpdatedBy] = useState(() => UNIVERSITIES.map((_, i) => ({ who: "editor@example.com", when: `${2 + i}d ago` })));

  const panelRef = useRef(null);
  const config = configs[uniIndex];
  const step = expanded !== null && selected !== null ? config.sections[expanded]?.steps[selected] : null;
  const json = useMemo(() => JSON.stringify(config, null, 2), [config]);

  function applyStage(next) {
    setStage(next);
    if (next === 0) { setView("list"); setMode("editor"); setExpanded(null); setSelected(null); return; }
    setView("editor");
    if (next === 1) { setMode("editor"); setExpanded(null); setSelected(null); }
    if (next === 2) { setMode("editor"); setExpanded(0); setSelected(null); }
    if (next === 3) { setMode("editor"); setExpanded(0); setSelected(0); }
    if (next === 4) { setMode("json"); }
  }

  useEffect(() => { if (reducedMotion) setAutoPlay(false); }, [reducedMotion]);
  // Show the top of the step editor whenever a different step is picked.
  useEffect(() => { panelRef.current?.scrollTo({ top: 0 }); }, [expanded, selected]);
  useEffect(() => {
    if (!autoPlay) return undefined;
    const timer = window.setTimeout(() => applyStage((stage + 1) % STAGES.length), 3600);
    return () => window.clearTimeout(timer);
  }, [autoPlay, stage]);

  const stop = () => setAutoPlay(false);

  function update(mutator) {
    stop();
    setSaved(false);
    setConfigs((all) => all.map((item, i) => {
      if (i !== uniIndex) return item;
      const copy = structuredClone(item);
      mutator(copy);
      return copy;
    }));
  }
  function updateStep(key, value) { update((c) => { c.sections[expanded].steps[selected][key] = value; }); }
  function save() {
    stop();
    setSaved(true);
    setUpdatedBy((all) => all.map((item, i) => (i === uniIndex ? { who: "you@example.com", when: "just now" } : item)));
  }
  function openEditor(index) { stop(); setUniIndex(index); setView("editor"); setMode("editor"); setExpanded(null); setSelected(null); setStage(1); }

  return (
    <div className="cfg-demo">
      <div className="workflow-tabs" role="group" aria-label="Editor demo steps">
        {STAGES.map((item, index) => (
          <button key={item.label} type="button" className={`workflow-tab${index === stage ? " workflow-tab--active" : ""}`} aria-pressed={index === stage} onClick={() => { stop(); applyStage(index); }}>
            <span>{String(index + 1).padStart(2, "0")}</span>{item.label}
          </button>
        ))}
        <button className="workflow-replay" type="button" onClick={() => setAutoPlay((value) => !value)}>{autoPlay ? "pause" : "play"} demo</button>
      </div>
      <p className="cfg-stage-note" aria-live="polite">{STAGES[stage].note}</p>

      <div className="cfg-app">
        <div className="cfg-topbar"><strong>University configuration</strong><span className="cfg-sample">Mockup · fictional data</span></div>

        {view === "list" && (
          <div className="cfg-list">
            <div className="cfg-stats">
              <div><small>Universities onboarded</small><b>{portalCount}</b></div>
              <div><small>Showing</small><b>{UNIVERSITIES.length} sample rows</b></div>
              <button type="button" className="cfg-new" disabled title="Not available in the mockup">+ New</button>
            </div>
            <div className="cfg-table-wrap">
              <table className="cfg-table">
                <thead><tr><th scope="col">Status</th><th scope="col">Sub-status</th><th scope="col">University</th><th scope="col">Start URL</th><th scope="col">Updated by</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {UNIVERSITIES.map((uni, index) => (
                    <tr key={uni.ref}>
                      <td><span className={`cfg-pill-status${configs[index].status === "active" ? " is-on" : ""}`}>{configs[index].status === "active" ? "Active" : "Inactive"}</span></td>
                      <td><span className={`cfg-sub cfg-sub--${configs[index].sub_status}`}>{configs[index].sub_status}</span></td>
                      <td><strong>{configs[index].university_name}</strong><small>Ref: {uni.ref}</small></td>
                      <td><code>{configs[index].start_url}</code></td>
                      <td><span>{updatedBy[index].who}</span><small>{updatedBy[index].when}</small></td>
                      <td><button type="button" className="cfg-edit" onClick={() => openEditor(index)} aria-label={`Edit ${uni.name}`}>✎ Edit</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {view === "editor" && (
          <div className="cfg-editor">
            <div className="cfg-editor-head">
              <strong>Edit configuration</strong>
              <span className={`cfg-saved${saved ? "" : " is-dirty"}`}>{saved ? "All changes saved" : "Unsaved changes"}</span>
              <div className="cfg-seg" role="group" aria-label="Editor view">
                <button type="button" aria-pressed={mode === "editor"} className={mode === "editor" ? "is-on" : ""} onClick={() => { stop(); setMode("editor"); setStage(selected !== null ? 3 : expanded !== null ? 2 : 1); }}>▷ Workflow editor</button>
                <button type="button" aria-pressed={mode === "json"} className={mode === "json" ? "is-on" : ""} onClick={() => { stop(); setMode("json"); setStage(4); }}>{"<>"} JSON</button>
              </div>
              <button type="button" className="cfg-close" onClick={() => { stop(); applyStage(0); }} aria-label="Back to university list">×</button>
            </div>

            <div className="cfg-meta">
              <label><span>Status</span><span className="cfg-inline"><Toggle on={config.status === "active"} label="Active" onChange={(on) => update((c) => { c.status = on ? "active" : "inactive"; })} />{config.status === "active" ? "Active" : "Inactive"}</span></label>
              <label><span>Sub-status</span><select value={config.sub_status} onChange={(e) => update((c) => { c.sub_status = e.target.value; })}><option value="live">Live</option><option value="testing">Testing</option><option value="draft">Draft</option></select></label>
              <label><span>Ref ID</span><input value={config.ref} readOnly /></label>
              <label><span>University name</span><input value={config.university_name} onChange={(e) => update((c) => { c.university_name = e.target.value; })} /></label>
              <label className="cfg-meta-wide"><span>Start URL</span><input value={config.start_url} onChange={(e) => update((c) => { c.start_url = e.target.value; })} /></label>
            </div>

            {mode === "json" ? (
              <JsonBlock text={json} className="cfg-json" label="Stored configuration as JSON" />
            ) : (
              <div className={`cfg-body${step ? " has-panel" : ""}`}>
                <div className="cfg-pipeline">
                  <div className="cfg-option"><div><strong>Startup</strong><small>Optional login and form-ready detection for this university.</small></div><Toggle on={config.startup.enabled} label="Startup" onChange={(on) => update((c) => { c.startup.enabled = on; })} /></div>
                  <div className="cfg-option"><div><strong>Verification pause</strong><small>When a portal shows a bot-check page, the run pauses and asks the user to complete it instead of timing out.</small></div><Toggle on={config.verification_pause.enabled} label="Verification pause" onChange={(on) => update((c) => { c.verification_pause.enabled = on; })} /></div>

                  <p className="cfg-pipeline-title">Automation pipeline</p>
                  {config.sections.map((section, sIndex) => (
                    <div key={section.name} className="cfg-section-wrap">
                      <button type="button" className={`cfg-section${expanded === sIndex ? " is-open" : ""}`} aria-expanded={expanded === sIndex} onClick={() => { stop(); setExpanded(expanded === sIndex ? null : sIndex); setSelected(null); setStage(expanded === sIndex ? 1 : 2); }}>
                        <span className="cfg-chevron" aria-hidden="true">›</span>
                        <span><strong>{section.name}</strong><code>{section.validator}</code></span>
                        <span className="cfg-count">{section.steps.length} steps</span>
                      </button>
                      {expanded === sIndex && (
                        <div className="cfg-section-detail">
                          <div className="cfg-grid2">
                            <label><span>Section name</span><input value={section.name} onChange={(e) => update((c) => { c.sections[sIndex].name = e.target.value; })} /></label>
                            <label><span>Validator XPath</span><input className="mono" value={section.validator} onChange={(e) => update((c) => { c.sections[sIndex].validator = e.target.value; })} /></label>
                          </div>
                          <label className="cfg-check"><input type="checkbox" checked={section.may_be_unavailable} onChange={(e) => update((c) => { c.sections[sIndex].may_be_unavailable = e.target.checked; })} /><span><strong>Section may be unavailable</strong><small>The bot skips this section only after detecting a later configured section.</small></span></label>
                          <label><span>Continue XPath</span><input className="mono" value={section.continue_xpath} onChange={(e) => update((c) => { c.sections[sIndex].continue_xpath = e.target.value; })} /></label>
                          <div className="cfg-steps">
                            <div className="cfg-quick"><small>Quick actions</small>{QUICK_ACTIONS.map((key) => <span key={key}>{HANDLERS[key]}</span>)}</div>
                            <ol className="cfg-step-flow">
                              {section.steps.map((item, index) => (
                                <li key={index}>
                                  <button type="button" className={`cfg-step${selected === index ? " is-selected" : ""}${item.handler === "manual" ? " is-manual" : ""}`} aria-pressed={selected === index} onClick={() => { stop(); setSelected(selected === index ? null : index); setStage(selected === index ? 2 : 3); }}>
                                    <strong>{item.field}</strong><em>{HANDLERS[item.handler]}</em>{item.required && <b aria-label="Required">*</b>}
                                  </button>
                                </li>
                              ))}
                            </ol>
                          </div>
                        </div>
                      )}
                      {sIndex < config.sections.length - 1 && <span className="cfg-then" aria-hidden="true">↓ then</span>}
                    </div>
                  ))}
                </div>

                {step && (
                  <aside ref={panelRef} className="cfg-panel" aria-label="Edit step">
                    <div className="cfg-panel-head"><div><strong>Edit step</strong><small>{config.sections[expanded].name} → {step.field}</small></div><button type="button" className="cfg-close" onClick={() => { stop(); setSelected(null); setStage(2); }} aria-label="Close step editor">×</button></div>
                    <label><span>Field name</span><input value={step.field} onChange={(e) => updateStep("field", e.target.value)} /></label>
                    <label><span>Action (handler)</span><select value={step.handler} onChange={(e) => updateStep("handler", e.target.value)}>{Object.entries(HANDLERS).map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></label>
                    <div className="cfg-overlay-box">
                      <strong>Missing-field overlay</strong>
                      <small>Shown in the browser overlay if this value is missing, so the user knows what to fill before clicking Resume.</small>
                      <label><span>Application page label</span><input value={step.overlay_label} onChange={(e) => updateStep("overlay_label", e.target.value)} /></label>
                    </div>
                    <label><span>XPath (element locator)</span><input className="mono" value={step.xpath} onChange={(e) => updateStep("xpath", e.target.value)} /></label>
                    <label><span>Transform path</span><input className="mono" value={step.source} placeholder="literal value or transform path" onChange={(e) => updateStep("source", e.target.value)} /></label>
                    <label><span>Date format (optional)</span><select value={step.date_format || DATE_FORMATS[0]} onChange={(e) => updateStep("date_format", e.target.value === DATE_FORMATS[0] ? "" : e.target.value)}>{DATE_FORMATS.map((f) => <option key={f}>{f}</option>)}</select></label>
                    <label className="cfg-check cfg-check--plain"><input type="checkbox" checked={step.required} onChange={(e) => updateStep("required", e.target.checked)} /><span><strong>Required</strong></span></label>
                  </aside>
                )}
              </div>
            )}

            <div className="cfg-foot">
              <button type="button" className="button button--secondary" onClick={() => { stop(); setConfigs((all) => all.map((item, i) => (i === uniIndex ? makeConfig(UNIVERSITIES[i]) : item))); setSaved(true); }}>Reset</button>
              <button type="button" className="button" onClick={save}>Update</button>
            </div>
          </div>
        )}
      </div>
      <p className="wf-modal-foot">A recreation of the onboarding editor with fictional universities, URLs and XPaths. Changes here stay in your browser.</p>
    </div>
  );
}
