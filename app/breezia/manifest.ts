import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/breezia/",
    name: "Breezia",
    short_name: "Breezia",
    description: "Breezia social media and content dashboard.",
    start_url: "/breezia/",
    scope: "/breezia/",
    display: "standalone",
    background_color: "#f2f8ff",
    theme_color: "#78b5f5",
    icons: [
      { src: "/brand-icons/breezia.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/brand-icons/breezia.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
    ]
  };
}
