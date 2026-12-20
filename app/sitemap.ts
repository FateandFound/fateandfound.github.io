import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const siteUrl = "https://fateandfound.github.io";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "/", priority: 1.0 },
    { path: "/style-archive/", priority: 0.8 },
    { path: "/guides/", priority: 0.7 },
    { path: "/policies/", priority: 0.5 },
    { path: "/bag/", priority: 0.4 },
    { path: "/account/", priority: 0.4 },
  ];

  return pages.map(({ path, priority }) => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency: "weekly",
    priority,
  }));
}
