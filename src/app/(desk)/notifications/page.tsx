import { SavedNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDayTime, one } from "@/lib/format";
import { markAllNotificationsRead, markNotificationRead } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const rows = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  const unread = rows.filter((row) => !row.read).length;
  return (
    <>
      <p className="kicker">Notices</p>
      <h1>In-app notes</h1>
      <SavedNote flag={one(query.saved)} text="Notices marked read." />
      <p>{unread === 0 ? "Nothing unread." : `${unread} unread.`}</p>
      {unread > 0 ? (
        <form action={markAllNotificationsRead}>
          <button className="btn btn-line" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      {rows.length === 0 ? <p>No notice yet. A streak count can leave one here when that preference is on.</p> : null}
      <div className="fields">
        {rows.map((row) => (
          <article key={row.id} className="card">
            <p className="kicker">{row.read ? "Read" : "Unread"} · {formatDayTime(row.createdAt)}</p>
            <h2>{row.title}</h2>
            <p>{row.body}</p>
            {!row.read ? (
              <form action={markNotificationRead}>
                <input type="hidden" name="id" value={row.id} />
                <button className="btn btn-line" type="submit">
                  Mark read
                </button>
              </form>
            ) : null}
          </article>
        ))}
      </div>
    </>
  );
}
