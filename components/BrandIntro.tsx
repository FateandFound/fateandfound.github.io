"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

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
  const pathname = usePathname() || "/";
  const isDashboard = pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/breezia" || pathname.startsWith("/breezia/") || pathname.startsWith("/businesscardbonds/");
  const [phase, setPhase] = useState<IntroPhase>(() => isDashboard ? "hidden" : "booting");
  const timeoutRef = useRef<number | undefined>(undefined);
  const previousOverflowRef = useRef("");

  useEffect(() => {
    if (isDashboard) {
      setPhase("hidden");
      window.dispatchEvent(new Event("ff-brand-intro-finished"));
      return;
    }

    const storageKey = "ff-brand-intro-seen";
    if (window.sessionStorage.getItem(storageKey) === "1") {
      setPhase("hidden");
      window.dispatchEvent(new Event("ff-brand-intro-finished"));
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.sessionStorage.setItem(storageKey, "1");
      setPhase("hidden");
      window.dispatchEvent(new Event("ff-brand-intro-finished"));
      return;
    }

    window.sessionStorage.setItem(storageKey, "1");
    previousOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let index = 0;
    const advance = () => {
      const step = sequence[index];
      if (!step) return;
      setPhase(step.phase);
      index += 1;
      if (step.duration > 0) timeoutRef.current = window.setTimeout(advance, step.duration);
      else {
        document.body.style.overflow = previousOverflowRef.current;
        window.dispatchEvent(new Event("ff-brand-intro-finished"));
      }
    };

    advance();

    return () => {
      if (timeoutRef.current !== undefined) window.clearTimeout(timeoutRef.current);
      document.body.style.overflow = previousOverflowRef.current;
    };
  }, [isDashboard]);

  const skip = () => {
    window.sessionStorage.setItem("ff-brand-intro-seen", "1");
    if (timeoutRef.current !== undefined) window.clearTimeout(timeoutRef.current);
    setPhase("exit");
    timeoutRef.current = window.setTimeout(() => {
      setPhase("hidden");
      document.body.style.overflow = previousOverflowRef.current;
      window.dispatchEvent(new Event("ff-brand-intro-finished"));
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
      <div className="ff-brand-intro__content" key={phase} aria-live="polite">
        <div className="ff-brand-intro__word">{words[phase] || ""}</div>
      </div>
      <button className="ff-brand-intro__skip" type="button" onClick={skip}>
        Skip intro
      </button>
    </div>
  );
}
