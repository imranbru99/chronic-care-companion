import Link from "next/link";
import { Empty, SavedNote } from "@/components/bits";
import { scopeWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatDayTime, one, statusLabel } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAny } from "@/server/session";

export const metadata = { title: "Appointments" };

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireAny("appointments.read.own", "appointments.read.all");
  const query = await searchParams;
  const status = one(query.status);
  const allowed = status === "planned" || status === "kept" || status === "missed" ? status : "";
  const rows = await prisma.appointment.findMany({
    where: { ...scopeWhere(user, "appointments.read.all"), ...(allowed ? { status: allowed } : {}) },
    include: { user: { select: { name: true } }, condition: { select: { name: true } } },
    orderBy: { startsAt: "asc" },
  });
  return (
    <>
      <p className="kicker">Appointments</p>
      <h1>Dates you asked the log to remember</h1>
      <SavedNote flag={one(query.deleted)} text="Appointment removed." />
      <p className="actions">
        <Link className="btn btn-line" href="/appointments?status=planned">Planned</Link>
        <Link className="btn btn-line" href="/appointments?status=kept">Kept</Link>
        <Link className="btn btn-line" href="/appointments?status=missed">Missed</Link>
        <Link className="btn btn-line" href="/appointments">All</Link>
      </p>
      {can(user, "appointments.write.own") || can(user, "appointments.write.all") ? (
        <p>
          <Link className="btn" href="/appointments/new">Add a date</Link>
        </p>
      ) : null}
      {rows.length === 0 ? <Empty text="No appointment matches this view." /> : (
        <table className="ledger">
          <thead>
            <tr>
              <th>When</th>
              <th>Title</th>
              <th>Place</th>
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
                <td>{row.place || "—"}</td>
                <td>{statusLabel(row.status)}</td>
                <td>{row.user.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
