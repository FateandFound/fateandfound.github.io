import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Bag",
  robots: { index: false, follow: true },
};

export default function ShoppingBagLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
