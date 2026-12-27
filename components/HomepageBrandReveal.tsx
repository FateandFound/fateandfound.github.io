"use client";

import { useEffect, useState } from "react";

type Phase = "waiting" | "visible";

export default function HomepageBrandReveal() {
  const [phase, setPhase] = useState<Phase>("waiting");

  useEffect(() => {
    let timer: number | undefined;
    let active = true;
    let started = false;

    const start = () => {
      if (!active || started) return;
      started = true;
      setPhase("visible");
      timer = window.setTimeout(() => {
        if (!active) return;
      }, 2200);
    };

    const handleFinished = () => start();
    window.addEventListener("ff-brand-intro-finished", handleFinished);

    if (
      window.sessionStorage.getItem("ff-brand-intro-seen") === "1" &&
      !document.querySelector(".ff-brand-intro")
    ) {
      start();
    }

    return () => {
      active = false;
      window.removeEventListener("ff-brand-intro-finished", handleFinished);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  if (phase === "waiting") return null;

  return (
    <div className="ff-home-brand-reveal" aria-live="polite">
      <img
        className="ff-home-brand-reveal__logo is-fading-in"
        src="/logo.svg"
        alt="Fate & Found"
      />
      <h1 className="ff-home-brand-reveal__title">Fate &amp; Found Online</h1>
    </div>
  );
}
