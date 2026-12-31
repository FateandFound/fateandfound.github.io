import type { Metadata } from "next";
import BusinessCardLinks from "./BusinessCardLinks";
import "./page.css";

export const metadata: Metadata = {
  title: "Fate & Found | All our links",
  description: "Shop pre-loved fashion, visit the Swap Shop and connect with Fate & Found.",
  alternates: { canonical: "https://fateandfound.github.io/businesscardbonds/" },
  robots: { index: true, follow: true },
};

export default function BusinessCardLinksPage() {
  return <BusinessCardLinks />;
}
