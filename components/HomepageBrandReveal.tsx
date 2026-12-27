"use client";

import { useEffect, useState } from "react";

type Phase = "waiting" | "title" | "finished";

export default function HomepageBrandReveal() {
  const [phase, setPhase] = useState<Phase>("waiting");

  useEffect(() => {
    let timer: number | undefined;
    let scrollTimer: number | undefined;
    let frame = 0;
    let active = true;

    const start = () => {
      if (!active || phase !== "waiting") return;
      setPhase("title");
      timer = window.setTimeout(() => {
        if (!active) return;
        setPhase("finished");

        // Reveal the shop with a deliberately slow, eased scroll.
        // The title stays in the hero above the shop in the page.
        window.requestAnimationFrame(() => {
          scrollTimer = window.setTimeout(() => {
            if (!active) return;
            const shop = document.getElementById("shop");
            if (!shop) return;

            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            const startY = window.scrollY;
            const targetY = Math.max(0, startY + shop.getBoundingClientRect().top);
            if (reduceMotion) {
              window.scrollTo(0, targetY);
              return;
            }

            const distance = targetY - startY;
            const duration = 3200;
            const startTime = performance.now();
            const easeInOut = (t: number) =>
              t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

            const animateScroll = (now: number) => {
              if (!active) return;
              const progress = Math.min(1, (now - startTime) / duration);
              window.scrollTo(0, startY + distance * easeInOut(progress));
              if (progress < 1) frame = window.requestAnimationFrame(animateScroll);
            };
            frame = window.requestAnimationFrame(animateScroll);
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
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  if (phase === "waiting") return null;

  return (
    <div className="ff-home-brand-reveal" aria-live="polite">
      <h1 className="ff-home-brand-reveal__title">Fate &amp; Found Online</h1>
    </div>
  );
}
