"use client";

import { useEffect, useId, useRef } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

// Same visual pattern as the Ctrl+K palette: blurred backdrop, centred card.
// Closes on Esc and backdrop click, traps focus, restores focus on close.
export default function Modal({ open, onClose, title, kicker, wide = false, children }) {
  const dialogRef = useRef(null);
  const returnFocus = useRef(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    returnFocus.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = dialogRef.current;
    const first = dialog?.querySelector("[data-autofocus]") || dialog?.querySelector(FOCUSABLE) || dialog;
    window.setTimeout(() => first?.focus(), 0);

    function onKey(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const items = Array.from(dialog.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!items.length) { event.preventDefault(); dialog.focus(); return; }
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === firstItem || !dialog.contains(document.activeElement))) { event.preventDefault(); lastItem.focus(); }
      else if (!event.shiftKey && (document.activeElement === lastItem || !dialog.contains(document.activeElement))) { event.preventDefault(); firstItem.focus(); }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      returnFocus.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className="palette-backdrop wf-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={dialogRef} className={`palette wf-modal${wide ? " wf-modal--wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <div className="wf-modal-head">
          <div>{kicker && <p className="wf-modal-kicker">{kicker}</p>}<h2 id={titleId}>{title}</h2></div>
          <button type="button" className="wf-modal-close" onClick={onClose} aria-label="Close dialog"><kbd>Esc</kbd><span aria-hidden="true">×</span></button>
        </div>
        <div className="wf-modal-body">{children}</div>
      </div>
    </div>
  );
}
