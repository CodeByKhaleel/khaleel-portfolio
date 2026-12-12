"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

// Return focus to the trigger. If the dialog was opened with the pointer, closing it
// with Esc must not turn on the keyboard focus ring; it returns as soon as Tab is used.
function restoreFocus(el, openedWithKeyboard) {
  if (!el?.focus) return;
  const selection = window.getSelection?.();
  if (selection && !selection.isCollapsed && el.contains(selection.anchorNode)) selection.removeAllRanges();
  if (!openedWithKeyboard) {
    el.setAttribute("data-quiet-focus", "");
    const clear = (event) => {
      if (event.type === "keydown" && event.key !== "Tab") return;
      el.removeAttribute("data-quiet-focus");
      el.removeEventListener("blur", clear);
      document.removeEventListener("keydown", clear, true);
    };
    el.addEventListener("blur", clear);
    document.addEventListener("keydown", clear, true);
  }
  el.focus({ preventScroll: true });
}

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
    // Opened with a mouse or touch: the trigger was focused but not showing a focus ring.
    const openedWithKeyboard = Boolean(returnFocus.current?.matches?.(":focus-visible"));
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
      restoreFocus(returnFocus.current, openedWithKeyboard);
    };
  }, [open]);

  if (!open) return null;
  // Rendered into <body> so a transformed ancestor (the home page project chapters) cannot trap it.
  return createPortal(
    <div className="palette-backdrop wf-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={dialogRef} className={`palette wf-modal${wide ? " wf-modal--wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <div className="wf-modal-head">
          <div>{kicker && <p className="wf-modal-kicker">{kicker}</p>}<h2 id={titleId}>{title}</h2></div>
          <button type="button" className="wf-modal-close" onClick={onClose} aria-label="Close dialog"><kbd>Esc</kbd><span aria-hidden="true">×</span></button>
        </div>
        <div className="wf-modal-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
