import { notFound } from "next/navigation";
import { ErrorNote, SavedNote } from "@/components/bits";
import { PostForm } from "@/components/admin-forms";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deletePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { title: "Edit post" };

export default async function EditPostPage({ params, searchParams }: Props) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <p className="kicker">Journal</p>
      <h1>Edit post</h1>
      <SavedNote flag={one(query.saved)} text="Post saved." />
      <ErrorNote text={one(query.error) === "confirm" ? "Tick the box before deleting a post." : ""} />
      <PostForm post={post} />
      <form action={deletePost} className="panel" style={{ marginTop: "1rem" }}>
        <input type="hidden" name="id" value={post.id} />
        <label className="confirm">
          <input type="checkbox" name="confirm" />
          <span>Delete this post.</span>
        </label>
        <button className="btn btn-honey" type="submit">Delete post</button>
      </form>
    </>
  );
}
