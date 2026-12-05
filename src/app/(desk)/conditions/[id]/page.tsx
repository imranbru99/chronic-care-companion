import Link from "next/link";
import { notFound } from "next/navigation";
import { ErrorNote, SavedNote } from "@/components/bits";
import { canView } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatDay, formatDayTime, one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { deleteCondition } from "@/server/record-actions";
import { requireAny } from "@/server/session";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { title: "Condition" };

export default async function ConditionDetailPage({ params, searchParams }: Props) {
  const user = await requireAny("conditions.read.own", "conditions.read.all");
  const { id } = await params;
  const query = await searchParams;
  const row = await prisma.condition.findUnique({
    where: { id },
    include: {
      user: { select: { name: true } },
      checkIns: { orderBy: { day: "desc" }, take: 8 },
      appointments: { orderBy: { startsAt: "asc" }, take: 8 },
    },
  });
  if (!row || !canView(user, row.userId, "conditions.read.own", "conditions.read.all")) notFound();
  const canEdit = can(user, "conditions.write.all") || (can(user, "conditions.write.own") && user.id === row.userId);
  return (
    <>
      <p className="kicker">{row.user.name}</p>
      <h1>{row.name}</h1>
      <SavedNote flag={one(query.saved)} text="Condition saved." />
      <ErrorNote text={one(query.error) === "confirm" ? "Tick the box before removing a condition name." : ""} />
      <p>
        {row.status === "paused" ? "Paused" : "Tracking"}
        {row.startedOn ? ` · started ${formatDay(row.startedOn)}` : ""}
      </p>
      <p>{row.note || "No note on this name."}</p>
      {canEdit ? (
        <p className="actions">
          <Link className="btn" href={`/conditions/${row.id}/edit`}>
            Edit name
          </Link>
        </p>
      ) : null}
      <div className="split">
        <section>
          <h2>Check-ins</h2>
          <ul>
            {row.checkIns.map((item) => (
              <li key={item.id}>
                <Link href={`/check-ins/${item.id}`}>{formatDay(item.day)}</Link> · energy {item.energy}
              </li>
            ))}
          </ul>
          {row.checkIns.length === 0 ? <p>No check-in is attached to this name yet.</p> : null}
        </section>
        <section>
          <h2>Appointments</h2>
          <ul>
            {row.appointments.map((item) => (
              <li key={item.id}>
                <Link href={`/appointments/${item.id}`}>{item.title}</Link> · {formatDayTime(item.startsAt)}
              </li>
            ))}
          </ul>
          {row.appointments.length === 0 ? <p>No appointment is attached to this name yet.</p> : null}
        </section>
      </div>
      {canEdit ? (
        <form action={deleteCondition} className="panel" style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={row.id} />
          <label className="confirm">
            <input type="checkbox" name="confirm" />
            <span>Remove this condition name. Check-ins and appointments stay, without this link.</span>
          </label>
          <button className="btn btn-honey" type="submit">
            Remove condition
          </button>
        </form>
      ) : null}
    </>
  );
}
