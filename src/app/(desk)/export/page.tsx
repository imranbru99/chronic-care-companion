import Link from "next/link";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage() {
  const user = await requireUser();
  const all = can(user, "export.data");
  return (
    <>
      <p className="kicker">CSV</p>
      <h1>Download the rows you can see</h1>
      <p>Files use UTF-8 and a header row. Check-in columns are day, energy, energy label, note, condition, person, and email. Appointment columns are starts at, title, place, status, note, condition, person, and email.</p>
      <div className="card-grid">
        <article className="card">
          <h2>Your check-ins</h2>
          <p>Only the days on your account.</p>
          <a className="btn" href="/api/check-ins/export">Download</a>
        </article>
        <article className="card">
          <h2>Your appointments</h2>
          <p>Only the dates on your account.</p>
          <a className="btn" href="/api/appointments/export">Download</a>
        </article>
        <article className="card">
          <h2>Whole install</h2>
          {all ? (
            <p className="actions">
              <a className="btn" href="/api/check-ins/export?scope=all">All check-ins</a>
              <a className="btn" href="/api/appointments/export?scope=all">All appointments</a>
            </p>
          ) : (
            <p>The install-wide files need the export.data permission. Members keep their own files.</p>
          )}
        </article>
      </div>
      <p>
        <Link href="/guide">What the columns mean</Link>
      </p>
    </>
  );
}
