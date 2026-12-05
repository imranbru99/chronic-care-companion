import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDayTime } from "@/lib/format";
import { streakEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Studio" };

export default async function AdminHomePage() {
  await requireDesk();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const [people, conditions, checkInsToday, upcoming, pendingJobs, messages, flag, recent] = await Promise.all([
    prisma.user.count({ where: { active: true } }),
    prisma.condition.count(),
    prisma.checkIn.count({ where: { day: start } }),
    prisma.appointment.count({ where: { status: "planned", startsAt: { gte: new Date() } } }),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
    streakEnabled(),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { actor: true } }),
  ]);
  const stats = [
    ["People", people, "/admin/users"],
    ["Conditions", conditions, "/admin/conditions"],
    ["Check-ins today", checkInsToday, "/admin/check-ins"],
    ["Planned visits", upcoming, "/admin/appointments"],
    ["Pending jobs", pendingJobs, "/admin/jobs"],
    ["Messages", messages, "/admin/contacts"],
  ] as const;
  return (
    <>
      <p className="kicker">Studio</p>
      <h1>The install at a glance</h1>
      <p>streakEnabled is {flag ? "on" : "off"}. Staff can run jobs and edit logs. Staff cannot edit roles or delete accounts.</p>
      <div className="stat-row">
        {stats.map(([label, value, href]) => (
          <article key={label} className="card stat">
            <span className="muted">{label}</span>
            <b>{value}</b>
            <Link href={href}>Open</Link>
          </article>
        ))}
      </div>
      <h2>Recent audit</h2>
      <table className="ledger">
        <thead>
          <tr>
            <th>When</th>
            <th>Action</th>
            <th>Actor</th>
          </tr>
        </thead>
        <tbody>
          {recent.map((row) => (
            <tr key={row.id}>
              <td>{formatDayTime(row.createdAt)}</td>
              <td>{row.action}</td>
              <td>{row.actor?.name || "System"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
