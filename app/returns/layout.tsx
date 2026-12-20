import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Returns & Refund Requests",
  description: "Find out how to contact Fate & Found about a pre-loved clothing order, and submit a returns or refund request under our New Zealand consumer information.",
  alternates: { canonical: "/returns/" },
  openGraph: { title: "Returns & Refund Requests | Fate & Found NZ", description: "Customer care and returns request information from Fate & Found.", url: "/returns/", type: "website" },
};

export default function ReturnsLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
