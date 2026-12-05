import Link from "next/link";
import { notFound } from "next/navigation";
import { ErrorNote, SavedNote } from "@/components/bits";
import { PrintButton } from "@/components/print-button";
import { canView } from "@/lib/access";
import { prisma } from "@/lib/db";
import { energyHint, energyLabel } from "@/lib/energy";
import { formatDay, one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { deleteCheckIn } from "@/server/record-actions";
import { requireAny } from "@/server/session";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { title: "Check-in" };

export default async function CheckInDetailPage({ params, searchParams }: Props) {
  const user = await requireAny("checkins.read.own", "checkins.read.all");
  const { id } = await params;
  const query = await searchParams;
  const row = await prisma.checkIn.findUnique({
    where: { id },
    include: { user: true, condition: true },
  });
  if (!row || !canView(user, row.userId, "checkins.read.own", "checkins.read.all")) notFound();
  const canEdit = can(user, "checkins.write.all") || (can(user, "checkins.write.own") && user.id === row.userId);
  return (
    <>
      <p className="kicker">{row.user.name}</p>
      <h1>{formatDay(row.day)}</h1>
      <SavedNote flag={one(query.saved)} text="Check-in saved." />
      <ErrorNote text={one(query.error) === "confirm" ? "Tick the box before removing this check-in." : ""} />
      <p className="streak-num">{row.energy}</p>
      <p>
        {energyLabel(row.energy)}. {energyHint(row.energy)}
      </p>
      <p>{row.note || "No note on this day."}</p>
      <p className="muted">{row.condition ? row.condition.name : "No condition attached."}</p>
      <p className="disclaimer">
        Bring this note if it helps you remember your own words. Steady Day does not turn it into a treatment plan.
      </p>
      <div className="actions">
        <PrintButton />
        {canEdit ? (
          <Link className="btn" href={`/check-ins/${row.id}/edit`}>
            Edit check-in
          </Link>
        ) : null}
      </div>
      {canEdit ? (
        <form action={deleteCheckIn} className="panel no-print" style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={row.id} />
          <label className="confirm">
            <input type="checkbox" name="confirm" />
            <span>Remove this day from the log. The streak recounts from the days that remain.</span>
          </label>
          <button className="btn btn-honey" type="submit">
            Remove check-in
          </button>
        </form>
      ) : null}
    </>
  );
}
