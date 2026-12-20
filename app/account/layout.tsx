import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customer Account",
  robots: { index: false, follow: true },
};

export default function CustomerAccountLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
