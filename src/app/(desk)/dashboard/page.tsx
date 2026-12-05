import Link from "next/link";
import { EnergyPips } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isoDate } from "@/lib/dates";
import { formatDay, formatDayTime, formatEnergy } from "@/lib/format";
import { consecutiveStreak, lastDays } from "@/lib/streak";
import { streakEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const today = new Date();
  const [conditions, checkIns, nextAppointment, flag] = await Promise.all([
    prisma.condition.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" } }),
    prisma.checkIn.findMany({ where: { userId: user.id }, orderBy: { day: "desc" }, include: { condition: true } }),
    prisma.appointment.findFirst({
      where: { userId: user.id, status: "planned", startsAt: { gte: new Date() } },
      orderBy: { startsAt: "asc" },
      include: { condition: true },
    }),
    streakEnabled(),
  ]);
  const live = consecutiveStreak(checkIns.map((row) => isoDate(row.day)), today);
  const todayRow = checkIns.find((row) => isoDate(row.day) === isoDate(today));
  const ribbon = lastDays(7, today).map((day) => {
    const row = checkIns.find((item) => isoDate(item.day) === isoDate(day));
    return { key: isoDate(day), label: day.toLocaleDateString("en-GB", { weekday: "narrow" }), energy: row?.energy ?? null };
  });

  return (
    <>
      <p className="kicker">Dashboard</p>
      <h1>Hello, {user.name.split(" ")[0]}</h1>
      <p className="lede">Your condition names, today check-in, and the next appointment you saved.</p>
      <div className="stat-row">
        <article className="card stat">
          <span className="muted">Live streak</span>
          <b>{live.count}</b>
          <span className="muted">{live.through ? `through ${live.through}` : "No current run"}</span>
        </article>
        <article className="card stat">
          <span className="muted">Stored by job</span>
          <b>{user.streakCount}</b>
          <span className="muted">{flag ? "streakEnabled is on" : "streakEnabled is off"}</span>
        </article>
        <article className="card stat">
          <span className="muted">Conditions</span>
          <b>{conditions.length}</b>
          <span className="muted">{conditions.filter((item) => item.status === "tracking").length} tracking</span>
        </article>
        <article className="card stat">
          <span className="muted">Today</span>
          <b>{todayRow ? formatEnergy(todayRow.energy) : "Open"}</b>
          <span className="muted">{todayRow ? "Check-in saved" : "No check-in yet"}</span>
        </article>
      </div>
      <ol className="ribbon" aria-label="Last seven days" style={{ margin: "1rem 0" }}>
        {ribbon.map((day) => (
          <li key={day.key}>
            <span>{day.label}</span>
            <b>{day.energy ?? "–"}</b>
          </li>
        ))}
      </ol>
      <div className="split">
        <section className="panel">
          <h2>Conditions</h2>
          {conditions.length === 0 ? <p>No condition name yet. <Link href="/conditions/new">Type one</Link>.</p> : null}
          <ul>
            {conditions.map((item) => (
              <li key={item.id}>
                <Link href={`/conditions/${item.id}`}>{item.name}</Link> · {item.status}
              </li>
            ))}
          </ul>
        </section>
        <section className="panel">
          <h2>Next appointment</h2>
          {nextAppointment ? (
            <p>
              <Link href={`/appointments/${nextAppointment.id}`}>{nextAppointment.title}</Link>
              <br />
              {formatDayTime(nextAppointment.startsAt)}
              {nextAppointment.place ? ` · ${nextAppointment.place}` : ""}
            </p>
          ) : (
            <p>No planned appointment ahead. <Link href="/appointments/new">Add a date</Link>.</p>
          )}
        </section>
      </div>
      <section style={{ marginTop: "1rem" }}>
        <h2>Recent check-ins</h2>
        {checkIns.length === 0 ? (
          <p>
            A streak starts on the first day you log. <Link href="/check-ins/new">Check in</Link>.
          </p>
        ) : (
          <table className="ledger">
            <thead>
              <tr>
                <th>Day</th>
                <th>Energy</th>
                <th>Condition</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {checkIns.slice(0, 5).map((row) => (
                <tr key={row.id}>
                  <td>
                    <Link href={`/check-ins/${row.id}`}>{formatDay(row.day)}</Link>
                  </td>
                  <td>
                    <EnergyPips value={row.energy} />
                  </td>
                  <td>{row.condition?.name || "—"}</td>
                  <td>{row.note || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
