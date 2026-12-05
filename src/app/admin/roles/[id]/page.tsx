import { notFound } from "next/navigation";
import { SavedNote } from "@/components/bits";
import { RoleForm } from "@/components/admin-forms";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { can } from "@/lib/permissions";
import { requireDesk } from "@/server/session";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { title: "Role" };

export default async function RoleDetailPage({ params, searchParams }: Props) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const selected = role.permissions.map((row) => row.permissionId);
  return (
    <>
      <p className="kicker">Roles</p>
      <h1>{role.name}</h1>
      <SavedNote flag={one(query.saved)} text="Role saved." />
      {can(actor, "roles.write") ? (
        <RoleForm role={role} permissions={permissions} selected={selected} />
      ) : (
        <>
          <p>Staff cannot edit roles. The list below is read only.</p>
          <ul>
            {permissions.filter((item) => selected.includes(item.id)).map((item) => (
              <li key={item.id}>
                <strong>{item.name}</strong> · {item.key}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
