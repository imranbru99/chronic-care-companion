import { UserForm } from "@/components/admin-forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <p className="kicker">Accounts</p>
      <h1>Create an account</h1>
      <UserForm roles={roles} actorRole={actor.role} />
    </>
  );
}
