"use client";

import { useEffect, useRef, useState } from "react";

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
  | "online-title"
  | "logo-in"
  | "logo-hold"
  | "logo-out"
  | "online-return"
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
  { phase: "online-title", duration: 1350 },
  { phase: "logo-in", duration: 650 },
  { phase: "logo-hold", duration: 850 },
  { phase: "logo-out", duration: 650 },
  { phase: "online-return", duration: 1100 },
  { phase: "exit", duration: 850 },
  { phase: "hidden", duration: 0 },
];

const words: Partial<Record<IntroPhase, string>> = {
  fate: "Fate.",
  ampersand: "&.",
  found: "Found",
  brings: "Brings.",
  you: "you",
  "online-title": "Fate & Found Online",
  "online-return": "Fate & Found Online",
};

export default function BrandIntro() {
  const [phase, setPhase] = useState<IntroPhase>("booting");
  const timeoutRef = useRef<number | undefined>(undefined);
  const previousOverflowRef = useRef("");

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
    previousOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let index = 0;
    const finish = () => {
      setPhase("hidden");
      document.body.style.overflow = previousOverflowRef.current;
      window.requestAnimationFrame(() => {
        const shop = document.getElementById("shop");
        if (shop) shop.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    };
    const advance = () => {
      const step = sequence[index];
      if (!step) return;
      if (step.phase === "hidden") {
        finish();
        return;
      }
      setPhase(step.phase);
      index += 1;
      timeoutRef.current = window.setTimeout(advance, step.duration);
    };

    advance();

    return () => {
      if (timeoutRef.current !== undefined) window.clearTimeout(timeoutRef.current);
      document.body.style.overflow = previousOverflowRef.current;
    };
  }, []);

  const skip = () => {
    window.sessionStorage.setItem("ff-brand-intro-seen", "1");
    if (timeoutRef.current !== undefined) window.clearTimeout(timeoutRef.current);
    setPhase("exit");
    timeoutRef.current = window.setTimeout(() => {
      setPhase("hidden");
      document.body.style.overflow = previousOverflowRef.current;
      window.requestAnimationFrame(() => {
        document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }, 250);
  };

  if (phase === "hidden") return null;

  const isPink = ["pink-pause", "brings", "pause-three", "you", "online-title", "logo-in", "logo-hold", "logo-out", "online-return", "exit"].includes(phase);
  const isExiting = phase === "exit";
  const showingLogo = ["logo-in", "logo-hold", "logo-out"].includes(phase);
  const isOnlineTitle = phase === "online-title" || phase === "online-return";

  return (
    <div
      className={`ff-brand-intro${isPink ? " is-pink" : ""}${isExiting ? " is-exiting" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Fate and Found introduction"
    >
      <div
        className={`ff-brand-intro__visual${showingLogo ? " is-logo" : ""}${isOnlineTitle ? " is-online-title" : ""}${phase === "logo-in" ? " logo-fading-in" : ""}${phase === "logo-out" ? " logo-fading-out" : ""}`}
        key={phase}
        aria-live="polite"
      >
        {showingLogo ? (
          <img src="/logo.svg" alt="Fate & Found logo" />
        ) : (
          words[phase] || ""
        )}
      </div>
      <button className="ff-brand-intro__skip" type="button" onClick={skip}>
        Skip intro
      </button>
    </div>
  );
}
