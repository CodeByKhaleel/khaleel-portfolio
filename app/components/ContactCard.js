"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Behaviour for the server-rendered contact card: live Chennai time and copy-to-clipboard.
export default function ContactCard() {
  const pathname = usePathname();

  useEffect(() => {
    const clocks = Array.from(document.querySelectorAll("[data-clock]"));
    const tick = () => clocks.forEach((el) => {
      el.textContent = `${new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: el.dataset.clock })} IST`;
    });
    tick();
    const id = clocks.length ? window.setInterval(tick, 15000) : 0;

    let timer = 0;
    async function onClick(event) {
      const button = event.target.closest?.("[data-copy]");
      if (!button) return;
      const status = button.closest(".contact-card")?.querySelector("[data-copy-status]");
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = "Copied ✓";
        if (status) status.textContent = "Email address copied";
      } catch {
        button.textContent = "Press Ctrl+C";
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { button.textContent = "Copy"; if (status) status.textContent = ""; }, 1800);
    }
    document.addEventListener("click", onClick);
    return () => { window.clearInterval(id); window.clearTimeout(timer); document.removeEventListener("click", onClick); };
  }, [pathname]);

  return null;
}
