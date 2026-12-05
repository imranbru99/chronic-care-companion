import { notFound } from "next/navigation";
import { ErrorNote, SavedNote } from "@/components/bits";
import { UserForm } from "@/components/admin-forms";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { title: "Account" };

const errors: Record<string, string> = {
  confirm: "Tick the box before deleting an account.",
  self: "You cannot delete the account you are using.",
  "last-admin": "Keep at least one admin account.",
};

export default async function UserDetailPage({ params, searchParams }: Props) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const person = await prisma.user.findUnique({
    where: { id },
    include: { role: true, _count: { select: { checkIns: true, conditions: true, appointments: true } } },
  });
  if (!person) notFound();
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const canWrite = can(actor, "users.write") && (actor.role === "ADMIN" || person.role.name !== "ADMIN");
  return (
    <>
      <p className="kicker">{person.role.name}</p>
      <h1>{person.name}</h1>
      <SavedNote flag={one(query.saved)} text="Account saved." />
      <ErrorNote text={errors[one(query.error)] || ""} />
      <p className="muted">
        {person.email} · streak {person.streakCount}
        {person.streakThrough ? ` through ${person.streakThrough}` : ""} · {person._count.conditions} conditions · {person._count.checkIns} check-ins · {person._count.appointments} appointments
      </p>
      {canWrite ? <UserForm user={person} roles={roles} actorRole={actor.role} /> : <p>You can view this account. Editing an admin is limited to admins.</p>}
      {can(actor, "users.delete") ? (
        <form action={deleteUser} className="panel" style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={person.id} />
          <label className="confirm">
            <input type="checkbox" name="confirm" />
            <span>Delete this account and its conditions, check-ins, and appointments.</span>
          </label>
          <button className="btn btn-honey" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p className="muted">Deleting accounts is limited to admins. Staff can edit other details on non-admin accounts.</p>
      )}
    </>
  );
}
