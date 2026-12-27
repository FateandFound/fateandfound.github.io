"use client";

import { useEffect, useState } from "react";

type Phase = "waiting" | "title" | "logo-in" | "logo-hold" | "logo-out" | "finished";

export default function HomepageBrandReveal() {
  const [phase, setPhase] = useState<Phase>("waiting");

  useEffect(() => {
    let timer: number | undefined;
    let active = true;
    const start = () => {
      if (!active) return;
      setPhase("title");
      timer = window.setTimeout(() => {
        if (!active) return;
        setPhase("logo-in");
        timer = window.setTimeout(() => {
          if (!active) return;
          setPhase("logo-hold");
          timer = window.setTimeout(() => {
            if (!active) return;
            setPhase("logo-out");
            timer = window.setTimeout(() => {
              if (!active) return;
              setPhase("finished");
              window.requestAnimationFrame(() => {
                window.setTimeout(() => {
                  document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }, 120);
              });
            }, 720);
          }, 900);
        }, 700);
      }, 2200);
    };
    const handleFinished = () => start();
    window.addEventListener("ff-brand-intro-finished", handleFinished);
    if (window.sessionStorage.getItem("ff-brand-intro-seen") === "1" && !document.querySelector(".ff-brand-intro")) start();
    return () => {
      active = false;
      window.removeEventListener("ff-brand-intro-finished", handleFinished);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  if (phase === "waiting" || phase === "finished") return null;
  const showLogo = phase === "logo-in" || phase === "logo-hold" || phase === "logo-out";
  return (
    <div className="ff-home-brand-reveal" aria-live="polite">
      {showLogo ? (
        <img
          className={"ff-home-brand-reveal__logo " + (phase === "logo-in" ? "is-fading-in" : "") + (phase === "logo-out" ? " is-fading-out" : "")}
          src="/logo.svg"
          alt="Fate & Found logo"
        />
      ) : (
        <h1 className="ff-home-brand-reveal__title">Fate &amp; Found Online</h1>
      )}
    </div>
  );
}