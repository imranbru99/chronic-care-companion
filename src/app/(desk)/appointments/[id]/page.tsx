import Link from "next/link";
import { notFound } from "next/navigation";
import { ErrorNote, SavedNote } from "@/components/bits";
import { canView } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatDayTime, one, statusLabel } from "@/lib/format";
import { can } from "@/lib/permissions";
import { deleteAppointment } from "@/server/record-actions";
import { requireAny } from "@/server/session";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { title: "Appointment" };

export default async function AppointmentDetailPage({ params, searchParams }: Props) {
  const user = await requireAny("appointments.read.own", "appointments.read.all");
  const { id } = await params;
  const query = await searchParams;
  const row = await prisma.appointment.findUnique({
    where: { id },
    include: { user: true, condition: true },
  });
  if (!row || !canView(user, row.userId, "appointments.read.own", "appointments.read.all")) notFound();
  const canEdit = can(user, "appointments.write.all") || (can(user, "appointments.write.own") && user.id === row.userId);
  return (
    <>
      <p className="kicker">{statusLabel(row.status)}</p>
      <h1>{row.title}</h1>
      <SavedNote flag={one(query.saved)} text="Appointment saved." />
      <ErrorNote text={one(query.error) === "confirm" ? "Tick the box before removing this date." : ""} />
      <p>{formatDayTime(row.startsAt)}</p>
      <p>{row.place || "No place saved."}</p>
      <p>{row.note || "No note to bring."}</p>
      <p className="muted">
        {row.user.name}
        {row.condition ? ` · ${row.condition.name}` : ""}
      </p>
      {canEdit ? (
        <p>
          <Link className="btn" href={`/appointments/${row.id}/edit`}>
            Edit date
          </Link>
        </p>
      ) : null}
      {canEdit ? (
        <form action={deleteAppointment} className="panel">
          <input type="hidden" name="id" value={row.id} />
          <label className="confirm">
            <input type="checkbox" name="confirm" />
            <span>Remove this appointment from the log.</span>
          </label>
          <button className="btn btn-honey" type="submit">
            Remove appointment
          </button>
        </form>
      ) : null}
    </>
  );
}
