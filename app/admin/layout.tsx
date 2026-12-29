import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./admin-liquid-glass.css";
import "./admin-overhaul.css";
import "./product-inventory.css";
import "./admin-responsive-spacing.css";
import AdminLayoutClient from "./AdminLayoutClient";

export const metadata: Metadata = {
  manifest: "/admin/manifest.webmanifest",
  icons: {
    icon: [{ url: "/brand-icons/main-dashboard.svg", type: "image/svg+xml" }],
    shortcut: ["/brand-icons/main-dashboard.svg"],
    apple: "/brand-icons/main-dashboard.svg",
  },
  appleWebApp: { capable: true, title: "F&F Dashboard", statusBarStyle: "black-translucent" },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
