"use client";

import { useEffect, useState } from "react";

type IntroPhase =
  | "booting"
  | "fate"
  | "pause-one"
  | "ampersand"
  | "pause-two"
  | "found"
  | "pink-pause"
  | "brings"
  | "pause-three"
  | "you"
  | "exit"
  | "hidden";

const sequence: Array<{ phase: IntroPhase; duration: number }> = [
  { phase: "fate", duration: 900 },
  { phase: "pause-one", duration: 350 },
  { phase: "ampersand", duration: 650 },
  { phase: "pause-two", duration: 350 },
  { phase: "found", duration: 900 },
  { phase: "pink-pause", duration: 700 },
  { phase: "brings", duration: 800 },
  { phase: "pause-three", duration: 350 },
  { phase: "you", duration: 950 },
  { phase: "exit", duration: 850 },
  { phase: "hidden", duration: 0 },
];

const words: Partial<Record<IntroPhase, string>> = {
  fate: "Fate.",
  ampersand: "&.",
  found: "Found",
  brings: "Brings.",
  you: "you",
};

export default function BrandIntro() {
  const [phase, setPhase] = useState<IntroPhase>("booting");

  useEffect(() => {
    const storageKey = "ff-brand-intro-seen";
    if (window.sessionStorage.getItem(storageKey) === "1") {
      setPhase("hidden");
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.sessionStorage.setItem(storageKey, "1");
      setPhase("hidden");
      return;
    }

    window.sessionStorage.setItem(storageKey, "1");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let timeout: number | undefined;
    let index = 0;
    const advance = () => {
      const step = sequence[index];
      if (!step) return;
      setPhase(step.phase);
      index += 1;
      if (step.duration > 0) timeout = window.setTimeout(advance, step.duration);
      else document.body.style.overflow = previousOverflow;
    };

    advance();

    return () => {
      if (timeout !== undefined) window.clearTimeout(timeout);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const skip = () => {
    window.sessionStorage.setItem("ff-brand-intro-seen", "1");
    setPhase("exit");
    window.setTimeout(() => {
      setPhase("hidden");
      document.body.style.overflow = "";
    }, 250);
  };

  if (phase === "hidden") return null;

  const isPink = ["pink-pause", "brings", "pause-three", "you", "exit"].includes(phase);
  const isExiting = phase === "exit";

  return (
    <div
      className={`ff-brand-intro${isPink ? " is-pink" : ""}${isExiting ? " is-exiting" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Fate and Found introduction"
    >
      <div className="ff-brand-intro__word" key={phase} aria-live="polite">
        {words[phase] || ""}
      </div>
      <button className="ff-brand-intro__skip" type="button" onClick={skip}>
        Skip intro
      </button>
    </div>
  );
}
