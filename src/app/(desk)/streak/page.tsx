import Link from "next/link";
import { ErrorNote, SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isoDate, weekdayShort } from "@/lib/dates";
import { one } from "@/lib/format";
import { consecutiveStreak, lastDays } from "@/lib/streak";
import { streakEnabled } from "@/lib/settings";
import { queueOwnStreak } from "@/server/record-actions";
import { requireAny } from "@/server/session";

export const metadata = { title: "Streak" };

export default async function StreakPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireAny("checkins.read.own", "checkins.read.all");
  const query = await searchParams;
  const [rows, flag, stored, jobs] = await Promise.all([
    prisma.checkIn.findMany({ where: { userId: user.id }, select: { day: true, energy: true } }),
    streakEnabled(),
    prisma.user.findUnique({ where: { id: user.id }, select: { streakCount: true, streakThrough: true } }),
    prisma.job.findMany({
      where: { type: "STREAK_COUNT", payload: { contains: user.id } },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);
  const live = consecutiveStreak(rows.map((row) => isoDate(row.day)));
  const byDay = new Map(rows.map((row) => [isoDate(row.day), row.energy]));
  const ribbon = lastDays(14).map((day) => ({
    key: isoDate(day),
    label: weekdayShort(day),
    energy: byDay.get(isoDate(day)) ?? null,
  }));
  return (
    <>
      <p className="kicker">Streak</p>
      <h1>Consecutive days with a check-in</h1>
      <SavedNote flag={one(query.saved)} text="STREAK_COUNT ran for your account." />
      <ErrorNote text={one(query.error) === "flag" ? "streakEnabled is off, so a new count was not queued." : ""} />
      <div className="stat-row">
        <article className="card stat">
          <span className="muted">Live count</span>
          <b>{live.count}</b>
          <span className="muted">{live.through || "No current run"}</span>
        </article>
        <article className="card stat">
          <span className="muted">Stored count</span>
          <b>{stored?.streakCount ?? 0}</b>
          <span className="muted">{stored?.streakThrough || "Job has not stored a day"}</span>
        </article>
        <article className="card stat">
          <span className="muted">Flag</span>
          <b>{flag ? "On" : "Off"}</b>
          <span className="muted">streakEnabled</span>
        </article>
        <article className="card stat">
          <span className="muted">Check-ins</span>
          <b>{rows.length}</b>
          <span className="muted">Days on your log</span>
        </article>
      </div>
      <p>The live count walks backward from today if today has a check-in, otherwise from yesterday. A missing day stops the run. Older check-ins stay on the log.</p>
      <ol className="ribbon" aria-label="Fourteen days">
        {ribbon.map((day) => (
          <li key={day.key}>
            <span>{day.label}</span>
            <b>{day.energy ?? "–"}</b>
          </li>
        ))}
      </ol>
      <form action={queueOwnStreak} style={{ marginTop: "1rem" }}>
        <button className="btn" type="submit" disabled={!flag}>
          Queue STREAK_COUNT for me
        </button>
      </form>
      <h2>Recent jobs</h2>
      {jobs.length === 0 ? <p>No STREAK_COUNT job mentions this account yet.</p> : (
        <table className="ledger">
          <thead>
            <tr>
              <th>Status</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>{job.status}</td>
                <td>{job.result || job.lastError || "Waiting"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p>
        <Link href="/guide">Read how the count is defined</Link>
      </p>
    </>
  );
}
