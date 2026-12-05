import { notFound } from "next/navigation";
import { ConditionForm } from "@/components/record-forms";
import { activePeople, canMutate } from "@/lib/access";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireAny } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Edit condition" };

export default async function EditConditionPage({ params }: Props) {
  const user = await requireAny("conditions.write.own", "conditions.write.all");
  const { id } = await params;
  const row = await prisma.condition.findUnique({ where: { id } });
  if (!row || !canMutate(user, row.userId, "conditions.write.own", "conditions.write.all")) notFound();
  const people = can(user, "conditions.write.all") ? await activePeople() : [];
  return (
    <>
      <p className="kicker">Conditions</p>
      <h1>Edit {row.name}</h1>
      <ConditionForm condition={row} people={people} canAssign={can(user, "conditions.write.all")} defaultOwnerId={row.userId} />
    </>
  );
}
