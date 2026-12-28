import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  manifest: "/breezia/manifest.webmanifest",
  icons: {
    icon: [{ url: "/brand-icons/breezia.svg", type: "image/svg+xml" }],
    shortcut: ["/brand-icons/breezia.svg"],
    apple: "/brand-icons/breezia.svg",
  },
  appleWebApp: { capable: true, title: "Breezia", statusBarStyle: "default" },
};

export default function BreeziaLayout({ children }: { children: ReactNode }) {
  return children;
}
