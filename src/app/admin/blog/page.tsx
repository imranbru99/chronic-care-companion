import Link from "next/link";
import { SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay, one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Journal desk" };

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <>
      <p className="kicker">Journal</p>
      <h1>Posts</h1>
      <SavedNote flag={one(query.deleted)} text="Post removed." />
      <p>
        <Link className="btn" href="/admin/blog/new">New post</Link>
      </p>
      <table className="ledger">
        <thead>
          <tr>
            <th>Title</th>
            <th>Status</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td>
                <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
              </td>
              <td>{post.published ? "Published" : "Draft"}</td>
              <td>{formatDay(post.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
