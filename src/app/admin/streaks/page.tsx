import Link from "next/link";
import { prisma } from "@/lib/db";
import { energyLabel } from "@/lib/energy";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Streaks" };

export default async function AdminStreaksPage() {
  await requireDesk();
  const [people, grouped] = await Promise.all([
    prisma.user.findMany({
      where: { active: true },
      orderBy: { streakCount: "desc" },
      select: { id: true, name: true, email: true, streakCount: true, streakThrough: true, role: { select: { name: true } } },
    }),
    prisma.checkIn.groupBy({ by: ["energy"], _count: { _all: true } }),
  ]);
  const max = Math.max(1, ...grouped.map((row) => row._count._all));
  return (
    <>
      <p className="kicker">Streaks</p>
      <h1>Stored counts and energy mix</h1>
      <p>Stored counts come from STREAK_COUNT. The bars count check-ins by the energy number people picked. They are not a health score.</p>
      <div className="bars">
        {[1, 2, 3, 4, 5].map((energy) => {
          const count = grouped.find((row) => row.energy === energy)?._count._all || 0;
          return (
            <div key={energy}>
              <div className="bar-meta" style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  {energy} · {energyLabel(energy)}
                </span>
                <span>{count}</span>
              </div>
              <div className="track">
                <div className="fill" style={{ width: `${Math.round((count / max) * 100)}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <table className="ledger">
        <thead>
          <tr>
            <th>Person</th>
            <th>Role</th>
            <th>Stored streak</th>
            <th>Through</th>
          </tr>
        </thead>
        <tbody>
          {people.map((person) => (
            <tr key={person.id}>
              <td>
                <Link href={`/admin/users/${person.id}`}>{person.name}</Link>
              </td>
              <td>{person.role.name}</td>
              <td>{person.streakCount}</td>
              <td>{person.streakThrough || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
