import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Partnerships & Collaborations",
  description: "Explore partnership and collaboration opportunities with Fate & Found, including brand, creator, community and event collaborations.",
  alternates: { canonical: "/partnerships/" },
  openGraph: {
    title: "Partnerships & Collaborations | Fate & Found",
    description: "Explore partnership and collaboration opportunities with Fate & Found.",
    url: "/partnerships/",
    type: "website",
  },
};

export default function PartnershipsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
