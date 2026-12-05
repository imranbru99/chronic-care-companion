import Link from "next/link";
import { SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDayTime, one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Messages" };

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <p className="kicker">Messages</p>
      <h1>Contact form</h1>
      <SavedNote flag={one(query.deleted)} text="Message removed." />
      <table className="ledger">
        <thead>
          <tr>
            <th>When</th>
            <th>From</th>
            <th>Subject</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatDayTime(row.createdAt)}</td>
              <td>{row.name}</td>
              <td>
                <Link href={`/admin/contacts/${row.id}`}>{row.subject}</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? <p>No messages yet.</p> : null}
    </>
  );
}
