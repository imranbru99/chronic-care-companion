import Link from "next/link";
import { prisma } from "@/lib/db";
import { energyLabel } from "@/lib/energy";
import { formatDay } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All check-ins" };

export default async function AdminCheckInsPage() {
  await requirePermission("checkins.read.all");
  const rows = await prisma.checkIn.findMany({
    include: { user: true, condition: true },
    orderBy: { day: "desc" },
    take: 200,
  });
  return (
    <>
      <p className="kicker">Check-ins</p>
      <h1>Every daily check-in</h1>
      <table className="ledger">
        <thead>
          <tr>
            <th>Day</th>
            <th>Energy</th>
            <th>Person</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/check-ins/${row.id}`}>{formatDay(row.day)}</Link>
              </td>
              <td>
                {row.energy} · {energyLabel(row.energy)}
              </td>
              <td>{row.user.name}</td>
              <td>{row.note || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
