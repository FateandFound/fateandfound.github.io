import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Fate & Found",
    short_name: "Fate & Found",
    description: "Discover pre-loved fashion and one-off finds.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#fff8f8",
    theme_color: "#f2b8c4",
    icons: [
      { src: "/brand-icons/fate-found.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/brand-icons/fate-found.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
    ]
  };
}
