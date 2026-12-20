import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The Fate & Found Lookbook — Pre-loved Outfit Inspiration",
  description: "Explore The Fate & Found Lookbook: outfits, editorials and creative looks styled with pre-loved clothing and one-off fashion finds.",
  alternates: { canonical: "/style-archive/" },
  openGraph: { title: "The Fate & Found Lookbook | Fate & Found NZ", description: "Outfits, editorials and creative looks styled with pre-loved fashion.", url: "/style-archive/", type: "website" },
};

export default function StyleArchiveLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
