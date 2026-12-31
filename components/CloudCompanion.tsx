"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import CloudMascot from "@/components/CloudMascot";

export default function CloudCompanion() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("I’m your little cloud guide. I’m here to help you find something lovely.");
  const pathname = usePathname();
  const shopHref = pathname === "/" ? "#shop" : "/#shop";

  useEffect(() => {
    const handleCloudMessage = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string }>).detail;
      if (detail?.message) setMessage(detail.message);
      setOpen(true);
    };
    window.addEventListener("ff:cloud-message", handleCloudMessage);
    return () => window.removeEventListener("ff:cloud-message", handleCloudMessage);
  }, []);

  if (pathname.startsWith("/admin") || pathname.startsWith("/breezia") || pathname.startsWith("/businesscardbonds")) return null;

  return (
    <div className="ff-cloud-companion">
      {open && (
        <section className="ff-cloud-message" id="ff-cloud-message" role="dialog" aria-label="Your Fate and Found cloud companion">
          <button type="button" className="ff-cloud-message-close" onClick={() => setOpen(false)} aria-label="Close cloud message">×</button>
          <p className="ff-cloud-message-eyebrow">A LITTLE HELLO FROM THE CLOUD</p>
          <h2>Well, hello there!</h2>
          <p>{message}</p>
          <a href={shopHref} onClick={() => setOpen(false)}>Explore the edit <span aria-hidden="true">↗</span></a>
        </section>
      )}
      <button
        type="button"
        className="ff-cloud-companion-trigger"
        aria-label={open ? "Close your cloud companion" : "Open your cloud companion"}
        aria-expanded={open}
        aria-controls="ff-cloud-message"
        onClick={() => setOpen(value => !value)}
      >
        <span className="ff-cloud-companion-sparkle" aria-hidden="true">✧</span>
        <CloudMascot className="ff-cloud-companion-art" decorative />
      </button>
    </div>
  );
}
