import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/bits";
import { formatDay } from "@/lib/format";
import { can } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/server/session";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  return { title: post?.title || "Journal" };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) notFound();
  if (!post.published) {
    const user = await getSessionUser();
    if (!user || !can(user, "blog.write")) notFound();
  }
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">{formatDay(post.publishedAt)} · {post.authorName}</p>
      <h1>{post.title}</h1>
      {!post.published ? <p className="note-ok">Draft. Only people who can edit the journal can see this.</p> : null}
      <p className="lede">{post.excerpt}</p>
      <ArticleBody content={post.content} />
      <p className="disclaimer">
        <strong>Not medical advice.</strong> This journal post does not change medicines or give a treatment plan.
      </p>
      <p>
        <Link href="/blog">All posts</Link>
      </p>
    </div>
  );
}
