"use client";

import { useEffect, useState } from "react";

type Phase = "waiting" | "title" | "finished";

export default function HomepageBrandReveal() {
  const [phase, setPhase] = useState<Phase>("waiting");

  useEffect(() => {
    let timer: number | undefined;
    let scrollTimer: number | undefined;
    let active = true;

    const start = () => {
      if (!active || phase !== "waiting") return;
      setPhase("title");
      timer = window.setTimeout(() => {
        if (!active) return;
        setPhase("finished");
        // Keep the title mounted in the homepage hero. Only move the page
        // down to reveal the shop; the title remains in the document above it.
        window.requestAnimationFrame(() => {
          scrollTimer = window.setTimeout(() => {
            if (active) {
              document.getElementById("shop")?.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
                block: "start",
              });
            }
          }, 120);
        });
      }, 2200);
    };

    const handleFinished = () => start();
    window.addEventListener("ff-brand-intro-finished", handleFinished);
    if (window.sessionStorage.getItem("ff-brand-intro-seen") === "1" && !document.querySelector(".ff-brand-intro")) {
      start();
    }

    return () => {
      active = false;
      window.removeEventListener("ff-brand-intro-finished", handleFinished);
      if (timer !== undefined) window.clearTimeout(timer);
      if (scrollTimer !== undefined) window.clearTimeout(scrollTimer);
    };
  }, []);

  if (phase === "waiting") return null;

  return (
    <div className="ff-home-brand-reveal" aria-live="polite">
      <h1 className="ff-home-brand-reveal__title">Fate &amp; Found Online</h1>
    </div>
  );
}
