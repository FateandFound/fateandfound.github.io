import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Clothing Size & Condition Guides",
  description: "Use the Fate & Found clothing size and condition guides to understand garment measurements and the condition grades used for pre-loved clothing.",
  alternates: { canonical: "/guides/" },
  openGraph: { title: "Clothing Size & Condition Guides | Fate & Found NZ", description: "Helpful guidance for choosing pre-loved clothing with confidence.", url: "/guides/", type: "article" },
};

export default function GuidesLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
