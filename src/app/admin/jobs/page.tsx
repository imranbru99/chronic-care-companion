import Link from "next/link";
import { ErrorNote, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDayTime, one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { enqueueEveryStreak, enqueueStreak, processJobQueue } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

const errors: Record<string, string> = {
  flag: "streakEnabled is off. Turn the flag on before queueing STREAK_COUNT.",
  person: "Choose an active person.",
};

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, people] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { createdBy: true } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return (
    <>
      <p className="kicker">Jobs</p>
      <h1>STREAK_COUNT queue</h1>
      <SavedNote flag={one(query.queued)} text="Streak count queued." />
      <ErrorNote text={errors[one(query.error)] || ""} />
      {one(query.processed) ? (
        <p className="note-ok">
          Processed {one(query.processed)}. Completed {one(query.completed)}. Failed {one(query.failed)}.
        </p>
      ) : null}
      {can(actor, "jobs.process") ? (
        <div className="split">
          <form action={processJobQueue} className="panel">
            <h2>Run due jobs</h2>
            <p>Pending rows with a run time in the past are locked, counted, and marked completed or failed.</p>
            <button className="btn" type="submit">Process queue</button>
          </form>
          <form action={enqueueStreak} className="panel">
            <h2>Queue one person</h2>
            <label>
              Person
              <select name="userId">
                {people.map((person) => (
                  <option key={person.id} value={person.id}>{person.name}</option>
                ))}
              </select>
            </label>
            <button className="btn" type="submit">Queue STREAK_COUNT</button>
          </form>
        </div>
      ) : null}
      {can(actor, "jobs.process") ? (
        <form action={enqueueEveryStreak}>
          <button className="btn btn-line" type="submit">Queue every active account</button>
        </form>
      ) : null}
      <table className="ledger">
        <thead>
          <tr>
            <th>Type</th>
            <th>Status</th>
            <th>Run</th>
            <th>By</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>
                <Link href={`/admin/jobs/${job.id}`}>{job.type}</Link>
              </td>
              <td>{job.status}</td>
              <td>{formatDayTime(job.runAt)}</td>
              <td>{job.createdBy?.name || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
