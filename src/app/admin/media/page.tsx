import { SavedNote } from "@/components/bits";
import { MediaForm } from "@/components/admin-forms";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deleteMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media" };

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <p className="kicker">Media</p>
      <h1>Register of files on this site</h1>
      <p>Rows point at paths such as /marks/leaf.svg. The register does not upload a binary by itself.</p>
      <SavedNote flag={one(query.saved)} text="Media row saved." />
      <SavedNote flag={one(query.deleted)} text="Media row removed." />
      <MediaForm />
      <table className="ledger">
        <thead>
          <tr>
            <th>Name</th>
            <th>Path</th>
            <th>Mime</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                {row.name}
                <div className="muted">{row.note}</div>
              </td>
              <td>
                <a href={row.path}>{row.path}</a>
              </td>
              <td>{row.mime}</td>
              <td>
                <form action={deleteMedia}>
                  <input type="hidden" name="id" value={row.id} />
                  <button className="btn btn-line" type="submit">Remove</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
