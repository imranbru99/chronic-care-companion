import Link from "next/link";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  const actor = await requireDesk();
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <p className="kicker">Roles</p>
      <h1>Who can do what</h1>
      {!can(actor, "roles.write") ? <p>You can read roles. Editing role permissions is limited to admins.</p> : null}
      <table className="ledger">
        <thead>
          <tr>
            <th>Role</th>
            <th>People</th>
            <th>Permissions</th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => (
            <tr key={role.id}>
              <td>
                <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
                <div className="muted">{role.description}</div>
              </td>
              <td>{role._count.users}</td>
              <td>{role._count.permissions}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
