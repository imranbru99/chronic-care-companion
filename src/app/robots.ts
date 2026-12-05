import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.APP_URL || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/dashboard", "/today", "/conditions", "/check-ins", "/appointments", "/streak", "/calendar", "/export", "/settings", "/profile", "/notifications", "/guide"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
