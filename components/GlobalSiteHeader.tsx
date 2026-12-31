"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useShoppingBag } from "@/lib/use-shopping-bag";

export default function GlobalSiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [discoverOpen, setDiscoverOpen] = useState(false);
  const [productRail, setProductRail] = useState(false);
  const [productRailReturning, setProductRailReturning] = useState(false);
  const railReturnTimer = useRef<number | null>(null);
  const [savedCount, setSavedCount] = useState(0);
  const [signedIn, setSignedIn] = useState(false);
  const { bag, bagLoaded } = useShoppingBag();

  useEffect(() => {
    const refreshSaved = () => {
      try {
        const value: unknown = JSON.parse(localStorage.getItem("ff-saved") || "[]");
        setSavedCount(Array.isArray(value) ? value.length : 0);
      } catch { setSavedCount(0); }
    };
    refreshSaved();
    window.addEventListener("storage", refreshSaved);
    window.addEventListener("ff:saved-updated", refreshSaved);
    return () => {
      window.removeEventListener("storage", refreshSaved);
      window.removeEventListener("ff:saved-updated", refreshSaved);
    };
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setSignedIn(Boolean(data.session));
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setSignedIn(Boolean(session));
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    const openRail = () => {
      if (railReturnTimer.current !== null) window.clearTimeout(railReturnTimer.current);
      railReturnTimer.current = null;
      setMenuOpen(false);
      setDiscoverOpen(false);
      setProductRailReturning(false);
      setProductRail(true);
    };
    const closeRail = () => {
      setProductRail(false);
      setProductRailReturning(true);
      if (railReturnTimer.current !== null) window.clearTimeout(railReturnTimer.current);
      railReturnTimer.current = window.setTimeout(() => {
        setProductRailReturning(false);
        railReturnTimer.current = null;
      }, 620);
    };
    window.addEventListener("ff:product-view-open", openRail);
    window.addEventListener("ff:product-view-close", closeRail);
    return () => {
      if (railReturnTimer.current !== null) window.clearTimeout(railReturnTimer.current);
      window.removeEventListener("ff:product-view-open", openRail);
      window.removeEventListener("ff:product-view-close", closeRail);
    };
  }, []);

  useEffect(() => {
    if (railReturnTimer.current !== null) window.clearTimeout(railReturnTimer.current);
    railReturnTimer.current = null;
    setProductRail(false);
    setProductRailReturning(false);
  }, [pathname]);

  const closeMenu = () => { setMenuOpen(false); setDiscoverOpen(false); };
  const bagCount = bagLoaded ? bag.length : 0;
  if (pathname.startsWith("/admin") || pathname.startsWith("/breezia") || pathname.startsWith("/account") || pathname.startsWith("/businesscardbonds")) return null;

  return (
    <>
    <style>{`@media(max-width:900px){.ff-global-discover-desktop{display:none!important}.ff-global-discover-mobile{display:flex!important;align-items:center;min-height:49px;padding:14px 2px;border-bottom:1px solid rgba(190,143,161,.22);color:inherit;text-decoration:none;font-size:9px;letter-spacing:.15em;text-transform:uppercase}}@media(min-width:901px){.ff-global-discover-mobile{display:none!important}}`}</style>
    <header className={`ff-global-header ${menuOpen ? "is-menu-open" : ""}${productRail ? " is-product-rail" : ""}${productRailReturning ? " is-product-rail-returning" : ""}`}>
      <a className="ff-global-brand" href="/" aria-label="Fate & Found home">
        <img src="/logo.svg" alt="Fate & Found" />
      </a>

      <nav className={`ff-global-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
        <a href="/#shop" onClick={closeMenu}>The Shop</a>
        <a href="/#swap" onClick={closeMenu}>Swap Shop</a>
        <a className="ff-global-discover-mobile" href="/discover/" onClick={closeMenu}>Discover</a>
        <div className="ff-global-discover ff-global-discover-desktop" onMouseEnter={() => setDiscoverOpen(true)} onMouseLeave={() => setDiscoverOpen(false)} onFocus={() => setDiscoverOpen(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDiscoverOpen(false); }}>
          <button type="button" aria-expanded={discoverOpen} onClick={() => setDiscoverOpen(value => !value)}>
            Discover <span aria-hidden="true">⌄</span>
          </button>
          {discoverOpen && (
            <div className="ff-global-dropdown">
              <p>THE WORLD OF FATE &amp; FOUND</p>
              <a href="/style-archive/" onClick={closeMenu}>The Lookbook <span>↗</span></a>
              <a href="/meet-the-founder/" onClick={closeMenu}>Meet the Founder <span>↗</span></a>
              <a href="/meet-the-team/" onClick={closeMenu}>Meet the Team <span>↗</span></a>
              <a href="/partnerships/" onClick={closeMenu}>Partnerships <span>↗</span></a>
              <a href="/guides/" onClick={closeMenu}>Shopping Guides <span>↗</span></a>
              <a href="/policies/" onClick={closeMenu}>Store Policies <span>↗</span></a>
            </div>
          )}
        </div>
        <a href="/contact-us/" onClick={closeMenu}>Contact</a>
      </nav>

      <div className="ff-global-actions">
        <a className="ff-global-account" href="/account/">{signedIn ? "My account" : "Account"}</a>
        <a className="ff-global-icon-link" href="/account/?view=saved" aria-label={`Saved pieces: ${savedCount}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.8a5.4 5.4 0 0 0-7.6 0L12 6l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.4 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"/></svg>
          <span>{savedCount}</span>
        </a>
        <a className="ff-global-icon-link" href="/bag/" aria-label={`Shopping bag: ${bagCount} items`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>
          <span>{bagCount}</span>
        </a>
        <a className="ff-global-shop-link" href="/#shop">Shop now <span>↗</span></a>
      </div>

      <button className="ff-global-menu-toggle" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>
        <span /><span />
      </button>
    </header>
    </>
  );
}
