import { notFound } from "next/navigation";
import { CheckInForm } from "@/components/record-forms";
import { activePeople, canMutate } from "@/lib/access";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireAny } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Edit check-in" };

export default async function EditCheckInPage({ params }: Props) {
  const user = await requireAny("checkins.write.own", "checkins.write.all");
  const { id } = await params;
  const row = await prisma.checkIn.findUnique({ where: { id } });
  if (!row || !canMutate(user, row.userId, "checkins.write.own", "checkins.write.all")) notFound();
  const assign = can(user, "checkins.write.all");
  const [people, conditions] = await Promise.all([
    assign ? activePeople() : Promise.resolve([]),
    prisma.condition.findMany({
      where: assign ? {} : { userId: row.userId },
      select: { id: true, name: true, userId: true },
      orderBy: { name: "asc" },
    }),
  ]);
  return (
    <>
      <p className="kicker">Check-in</p>
      <h1>Edit this day</h1>
      <CheckInForm checkIn={row} people={people} conditions={conditions} canAssign={assign} defaultOwnerId={row.userId} />
    </>
  );
}
