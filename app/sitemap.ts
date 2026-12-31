import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const siteUrl = "https://fateandfound.github.io";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "/", priority: 1.0 },
    { path: "/style-archive/", priority: 0.8 },
    { path: "/guides/", priority: 0.7 },
    { path: "/policies/", priority: 0.6 },
    { path: "/returns/", priority: 0.5 },
    { path: "/partnerships/", priority: 0.6 },
    { path: "/partnership-enquiry/", priority: 0.5 },
    { path: "/businesscardbonds/", priority: 0.4 },
  ];

  return pages.map(({ path, priority }) => ({
    url: new URL(path, siteUrl).toString(),
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority,
  }));
}
