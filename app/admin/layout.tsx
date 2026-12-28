import type { Metadata } from "next";
import type { ReactNode } from "react";
import AdminLayoutClient from "./AdminLayoutClient";

export const metadata: Metadata = {
  icons: {
    icon: [{ url: "/brand-icons/main-dashboard.svg?v=3", type: "image/svg+xml" }],
    shortcut: ["/brand-icons/main-dashboard.svg?v=3"],
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
