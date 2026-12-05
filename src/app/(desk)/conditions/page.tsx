import Link from "next/link";
import { Empty, SavedNote } from "@/components/bits";
import { scopeWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatDay, one, statusLabel } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireAny } from "@/server/session";

export const metadata = { title: "Conditions" };

export default async function ConditionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireAny("conditions.read.own", "conditions.read.all");
  const query = await searchParams;
  const q = one(query.q).trim();
  const rows = await prisma.condition.findMany({
    where: {
      ...scopeWhere(user, "conditions.read.all"),
      ...(q ? { name: { contains: q } } : {}),
    },
    include: { user: { select: { name: true } }, _count: { select: { checkIns: true, appointments: true } } },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <>
      <p className="kicker">Conditions</p>
      <h1>Names you are keeping</h1>
      <SavedNote flag={one(query.deleted)} text="Condition removed. Check-ins stay on their days." />
      <form className="inline-fields" method="get">
        <label>
          Search names
          <input name="q" defaultValue={q} />
        </label>
        <button className="btn" type="submit">
          Search
        </button>
      </form>
      {can(user, "conditions.write.own") || can(user, "conditions.write.all") ? (
        <p>
          <Link className="btn" href="/conditions/new">
            Add a condition name
          </Link>
        </p>
      ) : null}
      {rows.length === 0 ? <Empty text="No condition name matches this view." href="/conditions/new" label="Type a name" /> : null}
      {rows.length > 0 ? (
        <table className="ledger">
          <thead>
            <tr>
              <th>Name</th>
              <th>Status</th>
              <th>Started</th>
              <th>Check-ins</th>
              <th>Person</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/conditions/${row.id}`}>{row.name}</Link>
                </td>
                <td>{statusLabel(row.status)}</td>
                <td>{row.startedOn ? formatDay(row.startedOn) : "—"}</td>
                <td>{row._count.checkIns}</td>
                <td>{row.user.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </>
  );
}
