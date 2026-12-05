import { prisma } from "@/lib/db";
import { formatDayTime } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNotificationsPage() {
  await requirePermission("notifications.read");
  const rows = await prisma.notification.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <>
      <p className="kicker">Notices</p>
      <h1>Notices across accounts</h1>
      <table className="ledger">
        <thead>
          <tr>
            <th>When</th>
            <th>Person</th>
            <th>Title</th>
            <th>Read</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatDayTime(row.createdAt)}</td>
              <td>{row.user.name}</td>
              <td>
                {row.title}
                <div className="muted">{row.body}</div>
              </td>
              <td>{row.read ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
