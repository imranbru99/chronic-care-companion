import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDayTime, statusLabel } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All appointments" };

export default async function AdminAppointmentsPage() {
  await requirePermission("appointments.read.all");
  const rows = await prisma.appointment.findMany({
    include: { user: true },
    orderBy: { startsAt: "asc" },
  });
  return (
    <>
      <p className="kicker">Appointments</p>
      <h1>Every saved date</h1>
      <table className="ledger">
        <thead>
          <tr>
            <th>When</th>
            <th>Title</th>
            <th>Status</th>
            <th>Person</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/appointments/${row.id}`}>{formatDayTime(row.startsAt)}</Link>
              </td>
              <td>{row.title}</td>
              <td>{statusLabel(row.status)}</td>
              <td>{row.user.name}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
