import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  icons: {
    icon: [{ url: "/brand-icons/breezia.svg?v=3", type: "image/svg+xml" }],
    shortcut: ["/brand-icons/breezia.svg?v=3"],
  },
};

export default function BreeziaLayout({ children }: { children: ReactNode }) {
  return children;
}
