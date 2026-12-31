"use client";

import { useEffect, useState } from "react";
import CloudMascot from "@/components/CloudMascot";
import { supabase } from "@/lib/supabase";

type LinkRecord = {
  id: string;
  title: string;
  platform: string;
  handle: string;
  href: string;
  is_enabled: boolean;
  is_coming_soon: boolean;
  sort_order: number;
};

const initialLinks: LinkRecord[] = [
  { id: "online-store", title: "Shop Fate & Found Online", platform: "website", handle: "Fate & Found Online", href: "https://fateandfound.github.io/", is_enabled: true, is_coming_soon: false, sort_order: 10 },
  { id: "swap-shop", title: "Visit our Swap Shop", platform: "swap", handle: "26 North Street, Palmerston North", href: "https://www.google.com/maps/search/?api=1&query=26+North+Street+Palmerston+North", is_enabled: true, is_coming_soon: false, sort_order: 20 },
  { id: "contact", title: "Contact Fate & Found", platform: "email", handle: "Fateandfound1@gmail.com", href: "mailto:Fateandfound1@gmail.com", is_enabled: true, is_coming_soon: false, sort_order: 30 },
  { id: "meet-founder", title: "Meet the Founder", platform: "founder", handle: "Our story", href: "https://fateandfound.github.io/meet-the-founder/", is_enabled: true, is_coming_soon: false, sort_order: 40 },
  { id: "instagram", title: "Instagram", platform: "instagram", handle: "@fateandfound1", href: "https://www.instagram.com/fateandfound1/", is_enabled: true, is_coming_soon: false, sort_order: 50 },
  { id: "facebook", title: "Facebook", platform: "facebook", handle: "Fate & Found", href: "https://www.facebook.com/p/Fate-found-61592854718625/", is_enabled: true, is_coming_soon: false, sort_order: 60 },
  { id: "tiktok", title: "TikTok", platform: "tiktok", handle: "Coming soon", href: "", is_enabled: true, is_coming_soon: true, sort_order: 70 },
  { id: "youtube", title: "YouTube", platform: "youtube", handle: "Coming soon", href: "", is_enabled: true, is_coming_soon: true, sort_order: 80 },
];

function LinkIcon({ platform }: { platform: string }) {
  const common = { width: 21, height: 21, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  if (platform === "instagram") return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>;
  if (platform === "facebook") return <svg {...common}><path d="M14 21v-8h3l.5-3H14V8c0-1 .4-1.5 1.6-1.5H18V4h-2.8C12.5 4 11 5.5 11 8v2H8v3h3v8z" fill="currentColor" stroke="none"/></svg>;
  if (platform === "tiktok") return <svg {...common}><path d="M14 4v11.2a3.3 3.3 0 1 1-3-3.3M14 4c.6 2.8 2.2 4.3 5 4.7"/></svg>;
  if (platform === "youtube") return <svg {...common}><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/></svg>;
  if (platform === "email") return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>;
  if (platform === "swap") return <svg {...common}><path d="M4 8h15l-3-3m4 11H5l3 3"/></svg>;
  if (platform === "founder") return <svg {...common}><circle cx="12" cy="8" r="3.5"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>;
  return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>;
}

export default function BusinessCardLinks() {
  const [links, setLinks] = useState<LinkRecord[]>(initialLinks);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    let active = true;
    void supabase.from("business_card_links")
      .select("id,title,platform,handle,href,is_enabled,is_coming_soon,sort_order")
      .eq("is_enabled", true)
      .order("sort_order", { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data?.length) setLinks(data as LinkRecord[]);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const mainLinks = links.filter(link => !["instagram", "facebook", "tiktok", "youtube"].includes(link.platform));
  const socialLinks = links.filter(link => ["instagram", "facebook", "tiktok", "youtube"].includes(link.platform));

  return (
    <main className="ff-links-page">
      <div className="ff-links-orb ff-links-orb-one" aria-hidden="true"/>
      <div className="ff-links-orb ff-links-orb-two" aria-hidden="true"/>
      <section className="ff-links-shell">
        <header className="ff-links-brand">
          <img className="ff-links-logo" src="/logo.svg" alt="Fate & Found — Op Shopping, Swap Shop System"/>
          <div className="ff-links-cloud-wrap"><CloudMascot className="ff-links-cloud" decorative/></div>
          <p className="ff-links-kicker">FATE &amp; FOUND · CONNECT WITH US</p>
          <h1>Pre-loved pieces,<br/><em>new beginnings.</em></h1>
          <p className="ff-links-description">Bringing people and fashion together through thoughtful shopping, swapping and giving clothing a second life.</p>
        </header>

        <section className="ff-links-primary" aria-label="Fate and Found links">
          {mainLinks.map(link => {
            const content = <><span className="ff-links-icon"><LinkIcon platform={link.platform}/></span><span className="ff-links-link-copy"><strong>{link.title}</strong><small>{link.handle}</small></span><span className="ff-links-arrow" aria-hidden="true">↗</span></>;
            return link.is_coming_soon || !link.href
              ? <div className="ff-links-card ff-links-card-disabled" key={link.id}>{content}<span className="ff-links-soon">Coming soon</span></div>
              : <a className="ff-links-card" href={link.href} key={link.id} target={link.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer">{content}</a>;
          })}
        </section>

        <section className="ff-links-social" aria-label="Social media">
          <p className="ff-links-section-label">FOLLOW ALONG</p>
          {socialLinks.map(link => {
            const content = <><span className="ff-links-social-icon"><LinkIcon platform={link.platform}/></span><span className="ff-links-social-name">{link.title}</span><span className="ff-links-social-handle">{link.handle}</span>{link.is_coming_soon || !link.href ? <span className="ff-links-social-soon">Coming soon</span> : <span className="ff-links-social-arrow" aria-hidden="true">↗</span>}</>;
            return link.is_coming_soon || !link.href
              ? <div className="ff-links-social-row ff-links-social-disabled" key={link.id}>{content}</div>
              : <a className="ff-links-social-row" href={link.href} key={link.id} target="_blank" rel="noopener noreferrer">{content}</a>;
          })}
        </section>

        <footer className="ff-links-footer">
          <span>BRING · SWAP · LOVE</span>
          <span>© {new Date().getFullYear()} FATE &amp; FOUND</span>
          {loading && <span className="ff-links-loading">Updating links…</span>}
        </footer>
      </section>
    </main>
  );
}
