"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import CloudMascot from "@/components/CloudMascot";

const WELCOME_SESSION_KEY = "ff-welcome-intro-v1";

export default function WelcomeIntro() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const shouldShowIntro = useRef<boolean | null>(null);
  const previousPath = useRef(pathname);
  const timers = useRef<{ fade: number | null; close: number | null }>({
    fade: null,
    close: null,
  });

  const finishIntro = useCallback(() => {
    setLeaving(true);
    if (timers.current.fade !== null) window.clearTimeout(timers.current.fade);
    if (timers.current.close !== null) window.clearTimeout(timers.current.close);
    timers.current.close = window.setTimeout(() => setVisible(false), 720);
  }, []);

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      if (pathname !== "/" && shouldShowIntro.current === true) {
        shouldShowIntro.current = false;
      }
    }

    if (pathname !== "/") {
      setVisible(false);
      return;
    }

    if (shouldShowIntro.current === null) {
      let alreadySeen = false;
      try {
        alreadySeen = window.sessionStorage.getItem(WELCOME_SESSION_KEY) === "seen";
        if (!alreadySeen) window.sessionStorage.setItem(WELCOME_SESSION_KEY, "seen");
      } catch {
        // The intro still works when browser storage is unavailable.
      }
      shouldShowIntro.current = !alreadySeen;
    }

    if (!shouldShowIntro.current) {
      setVisible(false);
      return;
    }

    setVisible(true);
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timers.current.fade = window.setTimeout(finishIntro, prefersReducedMotion ? 850 : 2300);

    return () => {
      if (timers.current.fade !== null) window.clearTimeout(timers.current.fade);
      if (timers.current.close !== null) window.clearTimeout(timers.current.close);
    };
  }, [pathname, finishIntro]);

  useEffect(() => {
    if (!visible || pathname !== "/") return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [visible, pathname]);

  if (!visible || pathname !== "/") return null;

  return (
    <div
      className={`ff-welcome-intro${leaving ? " is-leaving" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Fate and Found"
    >
      <div className="ff-welcome-orbit ff-welcome-orbit-one" aria-hidden="true" />
      <div className="ff-welcome-orbit ff-welcome-orbit-two" aria-hidden="true" />
      <div className="ff-welcome-content">
        <span className="ff-welcome-overline">PRE-LOVED · RE-LOVED</span>
        <img className="ff-welcome-logo" src="/logo.svg" alt="Fate & Found" />
        <p className="ff-welcome-intro-line">A LITTLE MORE LOVE FOR PRE-LOVED</p>
        <h1>Welcome to<br /><em>Fate &amp; Found.</em></h1>
        <p className="ff-welcome-tagline">Lovely things find their way.</p>
        <button type="button" autoFocus className="ff-welcome-enter" onClick={finishIntro}>
          Enter the edit <span aria-hidden="true">↗</span>
        </button>
        <p className="ff-welcome-footnote">A MORE THOUGHTFUL WAY TO FIND YOUR NEXT FAVOURITE</p>
      </div>
      <CloudMascot className="ff-welcome-cloud" decorative />
      <span className="ff-welcome-corner-note" aria-hidden="true">GOOD CLOTHES. NEW STORIES.</span>
    </div>
  );
}
