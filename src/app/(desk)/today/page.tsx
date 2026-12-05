import Link from "next/link";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { formatDayTime, formatEnergy } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Today" };

export default async function TodayPage() {
  const user = await requireUser();
  const today = new Date();
  const dayKey = isoDate(today);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const [rows, conditions, appointments] = await Promise.all([
    prisma.checkIn.findMany({ where: { userId: user.id }, include: { condition: true } }),
    prisma.condition.findMany({ where: { userId: user.id, status: "tracking" }, orderBy: { name: "asc" } }),
    prisma.appointment.findMany({
      where: { userId: user.id, startsAt: { gte: start } },
      orderBy: { startsAt: "asc" },
      take: 3,
    }),
  ]);
  const todayRow = rows.find((row) => isoDate(row.day) === dayKey) || null;

  return (
    <>
      <p className="kicker">Today</p>
      <h1>{today.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</h1>
      <div className="split">
        <section className="panel">
          <h2>Check-in</h2>
          {todayRow ? (
            <>
              <p>{formatEnergy(todayRow.energy)}</p>
              <p>{todayRow.note || "No note on this check-in."}</p>
              <p className="muted">{todayRow.condition?.name || "No condition attached"}</p>
              <Link className="btn" href={`/check-ins/${todayRow.id}/edit`}>
                Edit today
              </Link>
            </>
          ) : (
            <>
              <p>This calendar day does not have a check-in yet. One row covers the whole day.</p>
              <Link className="btn" href="/check-ins/new">
                Check in
              </Link>
            </>
          )}
        </section>
        <section className="panel">
          <h2>Tracking</h2>
          {conditions.length === 0 ? <p>No condition is in tracking status.</p> : null}
          <ul>
            {conditions.map((item) => (
              <li key={item.id}>
                <Link href={`/conditions/${item.id}`}>{item.name}</Link>
              </li>
            ))}
          </ul>
          <h2>Coming up</h2>
          {appointments.length === 0 ? <p>No appointment from today onward.</p> : null}
          <ul>
            {appointments.map((item) => (
              <li key={item.id}>
                <Link href={`/appointments/${item.id}`}>{item.title}</Link> · {formatDayTime(item.startsAt)}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
