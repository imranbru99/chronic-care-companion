import { requirePermission } from "@/server/session";

export const metadata = { title: "Studio CSV" };

export default async function AdminExportPage() {
  await requirePermission("export.data");
  return (
    <>
      <p className="kicker">CSV</p>
      <h1>Install export</h1>
      <p>These files include every person. Member exports from the day log stay limited to one account.</p>
      <p className="actions">
        <a className="btn" href="/api/check-ins/export?scope=all">All check-ins</a>
        <a className="btn" href="/api/appointments/export?scope=all">All appointments</a>
      </p>
    </>
  );
}
