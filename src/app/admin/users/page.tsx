import Link from "next/link";
import { SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Accounts" };

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const query = await searchParams;
  const rows = await prisma.user.findMany({
    include: { role: true, _count: { select: { checkIns: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <p className="kicker">Accounts</p>
      <h1>People on this install</h1>
      <SavedNote flag={one(query.deleted)} text="Account deleted." />
      {can(actor, "users.write") ? (
        <p>
          <Link className="btn" href="/admin/users/new">New account</Link>
        </p>
      ) : null}
      <table className="ledger">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Streak</th>
            <th>Active</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/admin/users/${row.id}`}>{row.name}</Link>
              </td>
              <td>{row.email}</td>
              <td>{row.role.name}</td>
              <td>{row.streakCount}</td>
              <td>{row.active ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
