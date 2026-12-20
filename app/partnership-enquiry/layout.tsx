import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Make a Partnership Enquiry",
  description: "Contact Fate & Found about brand partnerships, creator collaborations, community projects and events.",
  alternates: { canonical: "/partnership-enquiry/" },
  openGraph: {
    title: "Make a Partnership Enquiry | Fate & Found",
    description: "Tell Fate & Found about your partnership or collaboration idea.",
    url: "/partnership-enquiry/",
    type: "website",
  },
};

export default function PartnershipEnquiryLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
