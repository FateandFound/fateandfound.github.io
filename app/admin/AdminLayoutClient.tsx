"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { ReactNode, TouchEvent } from "react";
import { supabase } from "@/lib/supabase";
import KhatterBubble from "./KhatterBubble";
import MelissaAssistant from "./MelissaAssistant";

type IconName =
  | "home" | "store" | "building" | "truck" | "wallet" | "swap" | "sparkles"
  | "chart" | "shield" | "users" | "inbox" | "calendar" | "package"
  | "message" | "brain" | "settings" | "external" | "menu" | "close"
  | "chevron" | "grid" | "search" | "bell" | "clipboard" | "file"
  | "arrow" | "lock" | "check" | "clock";

const iconPaths: Record<IconName, ReactNode> = {
  home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
  store: <><path d="M3 9 5 3h14l2 6"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></>,
  building: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h2m2 0h2M9 11h2m2 0h2M9 15h2m2 0h2M10 21v-3h4v3"/></>,
  truck: <><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7.5" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/></>,
  wallet: <><rect x="3" y="5" width="18" height="15" rx="2.5"/><path d="M3 9h18M16 14h2"/></>,
  swap: <><path d="M4 7h15l-3-3M20 17H5l3 3"/><path d="M19 7v4M5 13v4"/></>,
  sparkles: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14ZM5 14l.7 1.8L7.5 16.5l-1.8.7L5 19l-.7-1.8-1.8-.7 1.8-.7L5 14Z"/></>,
  chart: <><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/></>,
  shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 5v1"/></>,
  inbox: <><path d="M4 4h16l2 11h-6l-2 3h-4l-2-3H2L4 4Z"/><path d="M2 15h6l2 3h4l2-3h6"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 14h3m-3 3h3"/></>,
  package: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v9l9 5 9-5V8M12 13v9M7.5 5.5l9 5"/></>,
  message: <><path d="M4 5h16v12H9l-5 4V5Z"/><path d="M8 9h8M8 13h5"/></>,
  brain: <><path d="M12 4a4 4 0 0 0-7 2 4 4 0 0 0 0 7 4 4 0 0 0 7 5M12 4a4 4 0 0 1 7 2 4 4 0 0 1 0 7 4 4 0 0 1-7 5M12 4v16"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.4.8l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.4-.8l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.6l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.4-.8l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.4.8l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.6Z"/></>,
  external: <><path d="M14 3h7v7M21 3l-9 9"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
  close: <><path d="m6 6 12 12M18 6 6 18"/></>,
  chevron: <><path d="m6 9 6 6 6-6"/></>,
  grid: <><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
  clipboard: <><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h3"/></>,
  file: <><path d="M6 3h8l5 5v13H6z"/><path d="M14 3v6h5M9 13h6m-6 4h6"/></>,
  arrow: <><path d="M5 12h14m-6-6 6 6-6 6"/></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/></>,
  check: <><path d="m5 12 4 4L19 6"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
};

function AdminIcon({ name, size = 17 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

const workspaceGroups = [
  { label: "HOME", icon: "home" as IconName, items: [
    { label: "Quick Access", href: "/admin/", icon: "home" as IconName },
    { label: "Daily Operations", href: "/admin/daily-operations/", icon: "calendar" as IconName },
  ]},
  { label: "STORE", icon: "store" as IconName, items: [
    { label: "Website Management", href: "/admin/website-management/", icon: "store" as IconName },
    { label: "In-store Management", href: "/admin/in-store-management/", icon: "building" as IconName },
  ]},
  { label: "OPERATIONS", icon: "truck" as IconName, items: [
    { label: "Shipping & Fulfilment", href: "/admin/shipping-fulfilment/", icon: "truck" as IconName },
    { label: "Finance & Tax", href: "/admin/finance-tax/", icon: "wallet" as IconName },
    { label: "Sellers & Swaps", href: "/admin/sellers-swaps-hub/", icon: "swap" as IconName },
  ]},
  { label: "GROWTH & INSIGHTS", icon: "chart" as IconName, items: [
    { label: "Social Media Studio", href: "/admin/social-media-studio/", icon: "sparkles" as IconName },
    { label: "Business Card Links", href: "/admin/business-card-links/", icon: "external" as IconName },
    { label: "Reports & Analytics", href: "/admin/reports-hub/", icon: "chart" as IconName },
  ]},
  { label: "ADMINISTRATION", icon: "shield" as IconName, items: [
    { label: "Business Systems", href: "/admin/business-systems/", icon: "shield" as IconName },
    { label: "Management Centre", href: "/admin/management-centre/", icon: "clipboard" as IconName },
    { label: "Team & Administration", href: "/admin/team-hub/", icon: "users" as IconName },
    { label: "Khatter · Team Chat", href: "/admin/team/?tab=messages", icon: "message" as IconName },
    { label: "Melissa · Agent", href: "/admin/melissa/", icon: "brain" as IconName },
    { label: "Melissa Management", href: "/admin/melissa-management/", icon: "settings" as IconName },
    { label: "Enquiries & Support", href: "/admin/support-hub/", icon: "inbox" as IconName },
  ]},
];

const routeGroups: Record<string, string[]> = {
  "/admin/website-management/": ["/admin/products/","/admin/orders/","/admin/customers/","/admin/returns/","/admin/reviews/","/admin/guides/","/admin/experience/","/admin/newsletter/","/admin/style-archive/","/admin/enquiries/"],
  "/admin/in-store-management/": ["/admin/intake/","/admin/products/","/admin/swap-shop-inventory/","/admin/returns/","/admin/customers/","/admin/shipping/"],
  "/admin/finance-tax/": ["/admin/finance/","/admin/finance/reconciliation/","/admin/analytics/"],
  "/admin/business-systems/": ["/admin/documents/","/admin/persistence-audit/","/admin/team/","/admin/login-history/"],
  "/admin/shipping-fulfilment/": ["/admin/shipping/","/admin/orders/","/admin/returns/"],
  "/admin/sellers-swaps-hub/": ["/admin/sellers-swaps/","/admin/intake/","/admin/swap-shop-inventory/"],
  "/admin/reports-hub/": ["/admin/analytics/","/admin/finance/","/admin/finance/reconciliation/","/admin/orders/","/admin/products/","/admin/swap-shop-inventory/"],
  "/admin/team-hub/": ["/admin/team/","/admin/login-history/","/admin/notifications/","/admin/persistence-audit/"],
  "/admin/support-hub/": ["/admin/enquiries/","/admin/customers/","/admin/notifications/"],
};

const pageTitles: Array<[string, string]> = [
  ["/admin/website-management/", "Website Management"],
  ["/admin/in-store-management/", "In-store Management"],
  ["/admin/finance-tax/", "Finance & Tax"],
  ["/admin/business-systems/", "Business Systems"],
  ["/admin/shipping-fulfilment/", "Shipping & Fulfilment"],
  ["/admin/sellers-swaps-hub/", "Sellers & Swaps"],
  ["/admin/reports-hub/", "Reports & Analytics"],
  ["/admin/team-hub/", "Team & Administration"],
  ["/admin/support-hub/", "Enquiries & Support"],
  ["/admin/products/edit/", "Product editor"],
  ["/admin/products/new/", "Add product"],
  ["/admin/finance/reconciliation/", "Finance reconciliation"],
  ["/admin/social-media-studio/", "Social Media Studio"],
  ["/admin/business-card-links/", "Business Card Links"],
  ["/admin/melissa-management/", "Melissa Management"],
  ["/admin/daily-operations/", "Daily Operations"],
  ["/admin/management-centre/", "Management Centre"],
  ["/admin/persistence-audit/", "Storage & Persistence Audit"],
  ["/admin/style-archive/", "Style Archive"],
  ["/admin/founder-story/", "Founder & Our Story"],
  ["/admin/meet-the-team/", "Meet the Team editor"],
  ["/admin/swap-shop-inventory/", "Swap Shop inventory"],
  ["/admin/sellers-swaps/", "Seller & swap management"],
  ["/admin/newsletter/", "Newsletter studio"],
  ["/admin/notifications/", "Notifications"],
  ["/admin/customers/", "Customers"],
  ["/admin/enquiries/", "Customer enquiries"],
  ["/admin/returns/", "Returns & refunds"],
  ["/admin/reviews/", "Reviews & ratings"],
  ["/admin/orders/", "Orders"],
  ["/admin/products/", "Product inventory"],
  ["/admin/shipping/", "Shipping & dispatch"],
  ["/admin/finance/", "Finance & Tax"],
  ["/admin/analytics/", "Sales analytics"],
  ["/admin/guides/", "Shopping Guides"],
  ["/admin/experience/", "Homepage & theme"],
  ["/admin/documents/", "Business documents"],
  ["/admin/team/", "Team & Access"],
  ["/admin/account/", "My account"],
  ["/admin/login-history/", "Login history"],
  ["/admin/tutorial/", "Dashboard tutorial"],
  ["/admin/melissa/", "Melissa Agent"],
];

const sectorRoutes = new Set([
  "/admin/website-management/","/admin/in-store-management/","/admin/finance-tax/",
  "/admin/business-systems/","/admin/shipping-fulfilment/","/admin/sellers-swaps-hub/",
  "/admin/reports-hub/","/admin/team-hub/","/admin/support-hub/",
]);

function getPageTitle(path: string) {
  return pageTitles.find(([href]) => path.startsWith(href))?.[1] ?? null;
}

function AdminWorkspaceBar({ pathname }: { pathname: string }) {
  const title = pathname === "/admin/" ? "Quick Access" : getPageTitle(pathname);
  if (!title) return null;

  return (
    <header className="admin-command-bar">
      <nav className="admin-command-breadcrumb" aria-label="Breadcrumb">
        <a href="/admin/" aria-label="Admin dashboard"><AdminIcon name="grid" size={15}/><span>Workspace</span></a>
        <span className="admin-command-slash">/</span>
        <span aria-current="page">{title}</span>
      </nav>
      <div className="admin-command-actions">
        <span className="admin-workspace-secure"><i/><AdminIcon name="lock" size={13}/> Private workspace</span>
        <a href="/admin/" className="admin-command-home"><AdminIcon name="home" size={15}/> Quick Access</a>
        <a href="/" className="admin-command-store" target="_blank" rel="noreferrer"><AdminIcon name="external" size={14}/> Storefront</a>
      </div>
    </header>
  );
}

function AdminSidebar({ mobileOpen, onMobileOpenChange }: { mobileOpen: boolean; onMobileOpenChange: (open: boolean) => void }) {
  const pathname = usePathname() || "/admin/";
  const [currentEmail, setCurrentEmail] = useState("");
  useEffect(() => { let active = true; void supabase?.auth.getSession().then(({ data }) => { if (active) setCurrentEmail((data.session?.user.email || "").toLowerCase()); }); const { data } = supabase?.auth.onAuthStateChange((_event, session) => { if (active) setCurrentEmail((session?.user.email || "").toLowerCase()); }) || { data: { subscription: { unsubscribe() {} } } }; return () => { active = false; data.subscription.unsubscribe(); }; }, []);
  useEffect(() => { onMobileOpenChange(false); }, [pathname, onMobileOpenChange]);
  useEffect(() => {
    if (!mobileOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onMobileOpenChange(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileOpen, onMobileOpenChange]);

  const currentPath = pathname.endsWith("/") ? pathname : pathname + "/";
  const allLinks = workspaceGroups.flatMap(group => group.items);
  const exact = allLinks.find(link => link.href.split("?")[0] !== "/admin/" && currentPath.startsWith(link.href.split("?")[0]));
  const grouped = allLinks.find(link => link.href.split("?")[0] !== "/admin/" && routeGroups[link.href]?.some(route => currentPath.startsWith(route)));
  const activeHref = exact?.href || grouped?.href || (currentPath === "/admin/" ? "/admin/" : undefined);

  return (
    <aside className={`admin-shared-sidebar${mobileOpen ? " mobile-menu-open" : ""}`}>
      <div className="admin-mobile-sidebar-bar">
        <a className="admin-shared-brand" href="/admin/">
          <span className="admin-brand-monogram">F&amp;F</span>
          <span className="admin-shared-brand-copy"><strong>Fate &amp; Found</strong><small>PRIVATE BUSINESS WORKSPACE</small></span>
        </a>
        <button type="button" className="admin-mobile-menu-toggle" aria-expanded={mobileOpen} aria-controls="admin-mobile-navigation" onClick={() => onMobileOpenChange(!mobileOpen)}>
          <AdminIcon name={mobileOpen ? "close" : "menu"} size={17}/>
          <span>{mobileOpen ? "Close" : "Menu"}</span>
        </button>
      </div>

      <nav id="admin-mobile-navigation" className="admin-sidebar-navigation" aria-label="Dashboard workspace" onClick={event => { if ((event.target as HTMLElement).closest("a")) onMobileOpenChange(false); }}>
        {workspaceGroups.map(group => {
          const activeGroup = group.items.some(link => activeHref === link.href);
          const links = (
            <div className="admin-sidebar-group-links">
              {group.items.map(link => {
                const active = activeHref === link.href;
                return (
                  <a key={link.href} href={link.href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
                    <span className="admin-sidebar-icon"><AdminIcon name={link.icon} size={16}/></span>
                    <span className="admin-sidebar-link-label">{link.label}</span>
                    {active && <span className="admin-sidebar-current-dot" aria-hidden="true"/>}
                  </a>
                );
              })}
            </div>
          );
          if (group.label === "HOME") {
            return <section className="admin-sidebar-group admin-sidebar-home" key={group.label}>
              <p className="admin-shared-label">{group.label}</p>{links}
            </section>;
          }
          return (
            <details className="admin-sidebar-group admin-sidebar-dropdown" key={group.label} open={activeGroup}>
              <summary className="admin-sidebar-dropdown-trigger">
                <span className="admin-sidebar-section-icon"><AdminIcon name={group.icon} size={15}/></span>
                <span>{group.label}</span>
                <span className="admin-sidebar-chevron"><AdminIcon name="chevron" size={14}/></span>
              </summary>
              {links}
            </details>
          );
        })}
        <section className="admin-sidebar-group admin-sidebar-account">
          <p className="admin-shared-label">PRIVATE ACCESS</p>
          <div className="admin-sidebar-group-links">
            <a href="/admin/account/" className={currentPath.startsWith("/admin/account/") ? "active" : ""} aria-current={currentPath.startsWith("/admin/account/") ? "page" : undefined}>
              <span className="admin-sidebar-icon"><AdminIcon name="lock" size={16}/></span>
              <span className="admin-sidebar-link-label">Account Management</span>
              {currentPath.startsWith("/admin/account/") && <span className="admin-sidebar-current-dot" aria-hidden="true"/>}
            </a>
            {currentEmail === "fateandfound1@gmail.com" && <a href="/admin/founder-story/" className={currentPath.startsWith("/admin/founder-story/") ? "active" : ""} aria-current={currentPath.startsWith("/admin/founder-story/") ? "page" : undefined}>
              <span className="admin-sidebar-icon"><AdminIcon name="users" size={16}/></span>
              <span className="admin-sidebar-link-label">Meet the Founder · Our Story</span>
              {currentPath.startsWith("/admin/founder-story/") && <span className="admin-sidebar-current-dot" aria-hidden="true"/>}
            </a>}
          </div>
        </section>
      </nav>

      <div className="admin-sidebar-footer">
        <div className="admin-sidebar-presence"><span className="admin-sidebar-presence-dot"/><span>Workspace secured</span></div>
        <a className="admin-shared-store-link" href="/" target="_blank" rel="noreferrer"><AdminIcon name="external" size={15}/> <span>View storefront</span></a>
      </div>
    </aside>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/admin/";
  const normalizedPath = pathname.endsWith("/") ? pathname : pathname + "/";
  const [hasSession, setHasSession] = useState(false);
  const gestureStart = useRef<{ x: number; y: number } | null>(null);
  const [mobileMenuIsOpen, setMobileMenuIsOpen] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let alive = true;
    let verification = 0;
    const syncSession = (session: { user?: { id: string; email?: string } | null } | null) => {
      const current = ++verification;
      if (!session?.user) { if (alive) setHasSession(false); return; }
      window.setTimeout(() => {
        void client.rpc("is_fate_found_admin").then(({ data, error }) => {
          if (alive && current === verification) setHasSession(!error && data === true);
        });
      }, 0);
    };
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => syncSession(session));
    void client.auth.getSession().then(({ data }) => syncSession(data.session));
    return () => { alive = false; verification++; subscription.unsubscribe(); };
  }, []);

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    gestureStart.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = gestureStart.current;
    gestureStart.current = null;
    if (!start || window.innerWidth > 760) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dy) > 70 || Math.abs(dx) < 78) return;
    const onSidebar = (event.target as HTMLElement).closest(".admin-shared-sidebar");
    if (!mobileMenuIsOpen && start.x <= 22 && dx > 78) setMobileMenuIsOpen(true);
    else if (mobileMenuIsOpen && onSidebar && dx < -78) setMobileMenuIsOpen(false);
  };

  return (
    <>
      {hasSession ? (
        <div className="admin-shared-shell" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <AdminSidebar mobileOpen={mobileMenuIsOpen} onMobileOpenChange={setMobileMenuIsOpen}/>
          <div className="admin-shared-content" key={normalizedPath}>
            <AdminWorkspaceBar pathname={normalizedPath}/>
            {children}
          </div>
        </div>
      ) : children}
      {hasSession && <><KhatterBubble/><MelissaAssistant/></>}
    </>
  );
}
