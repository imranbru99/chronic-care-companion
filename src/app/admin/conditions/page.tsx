import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDay, statusLabel } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All conditions" };

export default async function AdminConditionsPage() {
  await requirePermission("conditions.read.all");
  const rows = await prisma.condition.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <>
      <p className="kicker">Conditions</p>
      <h1>Every condition name</h1>
      <table className="ledger">
        <thead>
          <tr>
            <th>Name</th>
            <th>Status</th>
            <th>Started</th>
            <th>Person</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/conditions/${row.id}`}>{row.name}</Link>
              </td>
              <td>{statusLabel(row.status)}</td>
              <td>{row.startedOn ? formatDay(row.startedOn) : "—"}</td>
              <td>{row.user.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
