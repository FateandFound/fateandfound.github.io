"use client";

import { usePathname } from "next/navigation";

export default function GlobalSiteFooter() {
  const pathname = usePathname();
  if (pathname === "/" || pathname.startsWith("/admin") || pathname.startsWith("/breezia") || pathname.startsWith("/businesscardbonds")) return null;

  return (
    <div className="site-shell ff-global-footer-shell">
      <footer className="site-footer ff-editorial-footer">
        <div className="ff-footer-topline"><span>PRE-LOVED · RE-LOVED · RE-IMAGINED</span><a href="/">BACK TO THE TOP <b>↑</b></a></div>
        <div className="ff-footer-main">
          <div className="ff-footer-brand">
            <a href="/" aria-label="Fate & Found home"><img src="/logo.svg" alt="Fate & Found logo"/></a>
            <p>Lovely things find their way.</p>
            <span>Thoughtfully found. Ready for another chapter.</span>
            <div className="ff-footer-social" aria-label="Follow Fate &amp; Found">
              <a href="https://www.instagram.com/f.atefound/" target="_blank" rel="noopener noreferrer" aria-label="Fate &amp; Found on Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2"/><circle cx="12" cy="12" r="4.1"/><circle className="ff-social-dot" cx="17.8" cy="6.5" r="1"/></svg></a>
              <a href="https://www.facebook.com/p/Fate-found-61592854718625/" target="_blank" rel="noopener noreferrer" aria-label="Fate &amp; Found on Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.1 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.2H8.3V13H11v8z"/></svg></a>
              <span className="ff-social-coming-soon" role="img" aria-label="TikTok coming soon" title="TikTok coming soon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 3v11.2a4.2 4.2 0 1 1-3.5-4.1"/><path d="M14.2 3c.5 3.1 2.4 5 5.3 5.4"/></svg><small>COMING SOON</small></span>
            </div>
          </div>
          <nav className="ff-footer-column" aria-label="Shop links"><h2>THE SHOP</h2><a href="/#shop">Shop all pieces</a><a href="/#shop">New finds</a><a href="/#swap">The Swap Shop</a><a href="/guides/#size-guide">Size guide</a></nav>
          <nav className="ff-footer-column" aria-label="Discover links"><h2>DISCOVER</h2><a href="/#about">Our story</a><a href="/meet-the-founder/">Meet the founder</a><a href="/style-archive/">The Style Archive</a><a href="/partnerships/">Collaborations</a></nav>
          <nav className="ff-footer-column" aria-label="Help and information"><h2>HERE TO HELP</h2><a href="/contact-us/">Contact us</a><a href="/policies/#shipping">Shipping &amp; returns</a><a href="/policies/">Store policies</a><a href="/guides/">Shopping guides</a></nav>
        </div>
        <div className="ff-footer-bottom"><span>© 2026 FATE &amp; FOUND</span><span>MADE FOR ANOTHER CHAPTER · NEW ZEALAND</span><div><a href="/policies/#privacy">PRIVACY</a><a href="/policies/#terms">TERMS</a></div></div>
      </footer>
    </div>
  );
}
