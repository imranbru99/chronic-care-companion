import { notFound } from "next/navigation";
import { ErrorNote } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDayTime, one } from "@/lib/format";
import { deleteMessage } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { title: "Message" };

export default async function ContactDetailPage({ params, searchParams }: Props) {
  await requirePermission("messages.read");
  const { id } = await params;
  const query = await searchParams;
  const row = await prisma.contactMessage.findUnique({ where: { id }, include: { user: true } });
  if (!row) notFound();
  return (
    <>
      <p className="kicker">{formatDayTime(row.createdAt)}</p>
      <h1>{row.subject}</h1>
      <ErrorNote text={one(query.error) === "confirm" ? "Tick the box before removing a message." : ""} />
      <p>
        {row.name} · {row.email}
        {row.user ? ` · account ${row.user.email}` : ""}
      </p>
      <p>{row.message}</p>
      <form action={deleteMessage} className="panel">
        <input type="hidden" name="id" value={row.id} />
        <label className="confirm">
          <input type="checkbox" name="confirm" />
          <span>Remove this message from the desk.</span>
        </label>
        <button className="btn btn-honey" type="submit">Delete message</button>
      </form>
    </>
  );
}
