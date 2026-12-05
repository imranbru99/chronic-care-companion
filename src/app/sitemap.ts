import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  const paths = ["", "/about", "/features", "/pricing", "/blog", "/contact", "/privacy", "/terms", "/faq", "/how-it-works", "/disclaimer", "/accessibility", "/energy", "/rhythm", "/login", "/register"];
  let posts: Array<{ slug: string; updatedAt: Date }> = [];
  try {
    posts = await prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
  } catch {
    posts = [];
  }
  return [
    ...paths.map((path) => ({ url: `${base}${path || "/"}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.6 })),
    ...posts.map((post) => ({ url: `${base}/blog/${post.slug}`, lastModified: post.updatedAt, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
