"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const ICONS = {
  website: "/brand-icons/fate-found.svg?v=2",
  breezia: "/brand-icons/breezia.svg?v=2",
  admin: "/brand-icons/main-dashboard.svg?v=2",
} as const;

export default function RouteFavicon() {
  const pathname = usePathname() || "/";

  useEffect(() => {
    const normalized = pathname.toLowerCase();
    const href = normalized === "/breezia" || normalized.startsWith("/breezia/")
      ? ICONS.breezia
      : normalized === "/admin" || normalized.startsWith("/admin/")
        ? ICONS.admin
        : ICONS.website;

    document.querySelectorAll('link[rel~="icon"], link[rel="shortcut icon"]').forEach((link) => link.remove());

    const icon = document.createElement("link");
    icon.rel = "icon";
    icon.type = "image/svg+xml";
    icon.href = new URL(href, window.location.origin).toString();
    icon.setAttribute("data-route-favicon", "true");
    document.head.appendChild(icon);
  }, [pathname]);

  return null;
}
