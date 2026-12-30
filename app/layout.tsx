import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import "./storefront-redesign.css";
import "./mobile-responsive.css";
import "./checkout-experience.css";
import "./brand-intro.css";
import "./discover-team.css";
import CloudCompanion from "@/components/CloudCompanion";
import GlobalSiteHeader from "@/components/GlobalSiteHeader";
import GlobalSiteFooter from "@/components/GlobalSiteFooter";
import BrandIntro from "@/components/BrandIntro";
import RouteFavicon from "@/components/RouteFavicon";

const siteUrl = "https://fateandfound.github.io";
const socialProfiles = [
  "https://www.instagram.com/f.atefound/",
  "https://www.facebook.com/profile.php?id=61592854718625",
];

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Pre-loved Clothing & Fashion in New Zealand | Fate & Found",
    template: "%s | Fate & Found NZ",
  },
  description:
    "Discover pre-loved and second-hand clothing in New Zealand at Fate & Found. Shop one-off fashion finds, explore the Style Archive and learn about our community clothing swap shop.",
  applicationName: "Fate & Found",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/brand-icons/fate-found.svg",
    shortcut: "/brand-icons/fate-found.svg",
    apple: "/brand-icons/fate-found.svg",
  },
  appleWebApp: { capable: true, title: "Fate & Found", statusBarStyle: "default" },
  keywords: [
    "Fate & Found",
    "pre-loved clothing New Zealand",
    "second-hand clothing NZ",
    "pre-loved fashion",
    "second-hand fashion",
    "clothing swap shop",
    "sustainable fashion New Zealand",
    "one-off fashion finds",
  ],
  verification: {
    google: "s5cn5mwcJuVo69F2FcGf-BPetMw947Artpldk4Ba4H4",
  },
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Pre-loved Clothing & Fashion in New Zealand | Fate & Found",
    description:
      "Good clothes deserve another life. Discover pre-loved fashion, one-off finds and the Fate & Found community.",
    url: siteUrl,
    siteName: "Fate & Found",
    locale: "en_NZ",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pre-loved Clothing & Fashion in New Zealand | Fate & Found",
    description:
      "Discover pre-loved fashion, one-off finds and the Fate & Found community in New Zealand.",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": siteUrl + "/#organization",
      name: "Fate & Found",
      url: siteUrl,
      description:
        "A New Zealand pre-loved fashion and community clothing swap shop.",
      sameAs: socialProfiles,
    },
    {
      "@type": "OnlineStore",
      "@id": siteUrl + "/#store",
      name: "Fate & Found",
      url: siteUrl,
      description:
        "Discover pre-loved and second-hand clothing, one-off fashion finds and community clothing swap information.",
      image: siteUrl + "/logo.svg",
      currenciesAccepted: "NZD",
      areaServed: {
        "@type": "Country",
        name: "New Zealand",
      },
      sameAs: socialProfiles,
      parentOrganization: {
        "@id": siteUrl + "/#organization",
      },
    },
    {
      "@type": "WebSite",
      "@id": siteUrl + "/#website",
      url: siteUrl,
      name: "Fate & Found",
      inLanguage: "en-NZ",
      publisher: {
        "@id": siteUrl + "/#organization",
      },
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-NZ">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        <RouteFavicon />
        <BrandIntro />
        <GlobalSiteHeader />
        {children}
        <GlobalSiteFooter />
        <CloudCompanion />
        <Script id="metricool-tracker" strategy="afterInteractive">
          {`function loadScript(a){var b=document.getElementsByTagName("head")[0],c=document.createElement("script");c.type="text/javascript",c.src="https://tracker.metricool.com/resources/be.js",c.onreadystatechange=a,c.onload=a,b.appendChild(c)}loadScript(function(){beTracker.t({hash:"e8935f6f7617c4d1420a4edf2da8a5a0"})});`}
        </Script>
      </body>
    </html>
  );
}
