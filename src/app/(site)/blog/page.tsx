import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Journal"
        title="Writing about the log, not about treatment."
        lede="These notes explain how Steady Day stores a day. They do not tell you how to treat a condition."
      />
      <div className="fields">
        {posts.map((post) => (
          <article key={post.id} className="card">
            <p className="kicker">{formatDay(post.publishedAt)} · {post.authorName}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
        {posts.length === 0 ? <p>No published posts yet.</p> : null}
      </div>
    </div>
  );
}
