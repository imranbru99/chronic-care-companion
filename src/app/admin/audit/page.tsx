import { prisma } from "@/lib/db";
import { formatDayTime, one } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Audit" };

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("audit.read");
  const query = await searchParams;
  const entity = one(query.entity);
  const rows = await prisma.auditLog.findMany({
    where: entity ? { entity } : {},
    include: { actor: true },
    orderBy: { createdAt: "desc" },
    take: 150,
  });
  return (
    <>
      <p className="kicker">Audit</p>
      <h1>What changed</h1>
      <form className="inline-fields" method="get">
        <label>
          Entity
          <input name="entity" defaultValue={entity} placeholder="CheckIn" />
        </label>
        <button className="btn" type="submit">Filter</button>
      </form>
      <table className="ledger">
        <thead>
          <tr>
            <th>When</th>
            <th>Action</th>
            <th>Entity</th>
            <th>Actor</th>
            <th>Detail</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatDayTime(row.createdAt)}</td>
              <td>{row.action}</td>
              <td>{row.entity}</td>
              <td>{row.actor?.email || "—"}</td>
              <td>{row.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
