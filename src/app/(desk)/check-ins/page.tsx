import Link from "next/link";
import { Empty, EnergyPips, SavedNote } from "@/components/bits";
import { scopeWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { energyLabel } from "@/lib/energy";
import { formatDay, one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAny } from "@/server/session";

export const metadata = { title: "Check-ins" };

export default async function CheckInsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireAny("checkins.read.own", "checkins.read.all");
  const query = await searchParams;
  const energy = Number(one(query.energy));
  const whereEnergy = energy >= 1 && energy <= 5 ? energy : undefined;
  const rows = await prisma.checkIn.findMany({
    where: { ...scopeWhere(user, "checkins.read.all"), ...(whereEnergy ? { energy: whereEnergy } : {}) },
    include: { user: { select: { name: true } }, condition: { select: { name: true } } },
    orderBy: { day: "desc" },
    take: 100,
  });
  return (
    <>
      <p className="kicker">Check-ins</p>
      <h1>Days with energy and a note</h1>
      <SavedNote flag={one(query.deleted)} text="Check-in removed. The streak will recount if the flag is on." />
      <p className="actions">
        {[1, 2, 3, 4, 5].map((value) => (
          <Link key={value} className="btn btn-line" href={`/check-ins?energy=${value}`}>
            {value} · {energyLabel(value)}
          </Link>
        ))}
        <Link className="btn btn-line" href="/check-ins">
          All
        </Link>
      </p>
      {can(user, "checkins.write.own") || can(user, "checkins.write.all") ? (
        <p>
          <Link className="btn" href="/check-ins/new">
            New check-in
          </Link>
        </p>
      ) : null}
      {rows.length === 0 ? <Empty text="No check-in matches this filter." /> : (
        <table className="ledger">
          <thead>
            <tr>
              <th>Day</th>
              <th>Energy</th>
              <th>Condition</th>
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
                  <EnergyPips value={row.energy} /> {energyLabel(row.energy)}
                </td>
                <td>{row.condition?.name || "—"}</td>
                <td>{row.user.name}</td>
                <td>{row.note || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
