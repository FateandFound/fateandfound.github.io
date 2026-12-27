"use client";

import { useEffect, useState } from "react";

type Phase = "waiting" | "title-in" | "title-hold" | "logo-in" | "logo-hold" | "logo-out" | "title-return" | "finished";

export default function HomepageBrandReveal() {
  const [phase, setPhase] = useState<Phase>("waiting");

  useEffect(() => {
    let timer: number | undefined;
    let active = true;
    const steps: Array<{ phase: Phase; duration: number }> = [
      { phase: "title-in", duration: 750 },
      { phase: "title-hold", duration: 1450 },
      { phase: "logo-in", duration: 700 },
      { phase: "logo-hold", duration: 1000 },
      { phase: "logo-out", duration: 700 },
      { phase: "title-return", duration: 1500 },
      { phase: "finished", duration: 0 },
    ];
    const start = () => {
      if (!active || phase !== "waiting") return;
      let index = 0;
      const advance = () => {
        const step = steps[index++];
        if (!step) return;
        setPhase(step.phase);
        if (step.phase === "finished") {
          window.requestAnimationFrame(() => {
            document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
          });
          return;
        }
        timer = window.setTimeout(advance, step.duration);
      };
      advance();
    };
    const handleFinished = () => start();
    window.addEventListener("ff-brand-intro-finished", handleFinished);
    // The opening intro may have completed before this component's effect is attached.
    if (window.sessionStorage.getItem("ff-brand-intro-seen") === "1" && !document.querySelector(".ff-brand-intro")) {
      start();
    }
    return () => {
      active = false;
      window.removeEventListener("ff-brand-intro-finished", handleFinished);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  // Start is event-driven; the initial phase is intentionally stable.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "waiting" || phase === "finished") return null;
  const showLogo = phase === "logo-in" || phase === "logo-hold" || phase === "logo-out";
  const returningTitle = phase === "title-return";
  return (
    <div className="ff-home-brand-reveal" aria-live="polite">
      {showLogo ? (
        <img
          key={phase}
          className={`ff-home-brand-reveal__logo ${phase === "logo-in" ? "is-fading-in" : ""} ${phase === "logo-out" ? "is-fading-out" : ""}`}
          src="/logo.svg"
          alt="Fate & Found logo"
        />
      ) : (
        <h1 key={phase} className={`ff-home-brand-reveal__title ${returningTitle ? "is-returning" : ""}`}>
          Fate &amp; Found Online
        </h1>
      )}
    </div>
  );
}
