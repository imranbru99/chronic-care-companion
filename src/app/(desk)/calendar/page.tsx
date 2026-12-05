import Link from "next/link";
import { scopeWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { isoDate, monthCells, monthLabel } from "@/lib/dates";
import { one } from "@/lib/format";
import { requireAny } from "@/server/session";

export const metadata = { title: "Calendar" };

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireAny("checkins.read.own", "checkins.read.all");
  const query = await searchParams;
  const now = new Date();
  const year = Number(one(query.year)) || now.getFullYear();
  const month = Number(one(query.month));
  const monthIndex = Number.isInteger(month) && month >= 1 && month <= 12 ? month - 1 : now.getMonth();
  const start = new Date(year, monthIndex, 1);
  const end = new Date(year, monthIndex + 1, 1);
  const own = scopeWhere(user, "checkins.read.all");
  const [checkIns, appointments] = await Promise.all([
    prisma.checkIn.findMany({ where: { ...own, day: { gte: start, lt: end } }, select: { id: true, day: true, energy: true } }),
    prisma.appointment.findMany({
      where: { ...scopeWhere(user, "appointments.read.all"), startsAt: { gte: start, lt: end } },
      select: { id: true, title: true, startsAt: true },
    }),
  ]);
  const energyByDay = new Map(checkIns.map((row) => [isoDate(row.day), row]));
  const titlesByDay = new Map<string, Array<{ id: string; title: string }>>();
  for (const item of appointments) {
    const key = isoDate(item.startsAt);
    titlesByDay.set(key, [...(titlesByDay.get(key) || []), { id: item.id, title: item.title }]);
  }
  const prev = new Date(year, monthIndex - 1, 1);
  const next = new Date(year, monthIndex + 1, 1);
  const cells = monthCells(year, monthIndex);
  return (
    <>
      <p className="kicker">Calendar</p>
      <h1>{monthLabel(year, monthIndex)}</h1>
      <p className="actions">
        <Link className="btn btn-line" href={`/calendar?year=${prev.getFullYear()}&month=${prev.getMonth() + 1}`}>
          Previous
        </Link>
        <Link className="btn btn-line" href={`/calendar?year=${next.getFullYear()}&month=${next.getMonth() + 1}`}>
          Next
        </Link>
      </p>
      <div className="month" aria-label="Month">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label) => (
          <strong key={label}>{label}</strong>
        ))}
        {cells.map((day, index) => {
          if (!day) return <span key={`empty-${index}`} />;
          const key = isoDate(day);
          const checkIn = energyByDay.get(key);
          const titles = titlesByDay.get(key) || [];
          const href = checkIn ? `/check-ins/${checkIn.id}` : titles[0] ? `/appointments/${titles[0].id}` : "/check-ins/new";
          return (
            <Link key={key} className="day-cell" href={href}>
              <b>{day.getDate()}</b>
              {checkIn ? <small>Energy {checkIn.energy}</small> : <small>No check-in</small>}
              {titles.slice(0, 2).map((item) => (
                <small key={item.id}>{item.title}</small>
              ))}
            </Link>
          );
        })}
      </div>
    </>
  );
}
