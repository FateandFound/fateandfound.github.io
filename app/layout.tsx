import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fate & Found — Pre-loved, Re-loved",
  description: "Discover pre-loved clothing, thoughtful op shopping and the Fate & Found community swap shop. Bring, swap and love.",
  verification: {
    google: "s5cn5mwcJuVo69F2FcGf-BPetMw947Artpldk4Ba4H4",
  },
  openGraph: {
    title: "Fate & Found — Pre-loved, Re-loved",
    description: "Good clothes deserve another life. Discover Fate & Found.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}<Script id="metricool-tracker" strategy="afterInteractive">{`function loadScript(a){var b=document.getElementsByTagName("head")[0],c=document.createElement("script");c.type="text/javascript",c.src="https://tracker.metricool.com/resources/be.js",c.onreadystatechange=a,c.onload=a,b.appendChild(c)}loadScript(function(){beTracker.t({hash:"e8935f6f7617c4d1420a4edf2da8a5a0"})});`}</Script></body></html>;
}
