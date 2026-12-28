import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/admin/",
    name: "Fate & Found Dashboard",
    short_name: "F&F Dashboard",
    description: "Fate & Found business dashboard.",
    start_url: "/admin/",
    scope: "/admin/",
    display: "standalone",
    background_color: "#fff7f8",
    theme_color: "#7b1834",
    icons: [
      { src: "/brand-icons/main-dashboard.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/brand-icons/main-dashboard.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
    ]
  };
}
