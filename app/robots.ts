import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const siteUrl = "https://fateandfound.github.io";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
    host: siteUrl,
  };
}
