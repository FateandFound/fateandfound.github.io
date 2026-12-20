import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The Style Archive — Pre-loved Outfit Inspiration",
  description: "Explore the Fate & Found Style Archive: outfits, editorials and creative looks styled with pre-loved clothing and one-off fashion finds.",
  alternates: { canonical: "/style-archive/" },
  openGraph: { title: "The Style Archive | Fate & Found NZ", description: "Outfits, editorials and creative looks styled with pre-loved fashion.", url: "/style-archive/", type: "website" },
};

export default function StyleArchiveLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
