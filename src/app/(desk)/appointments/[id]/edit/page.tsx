import { notFound } from "next/navigation";
import { AppointmentForm } from "@/components/record-forms";
import { activePeople, canMutate } from "@/lib/access";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireAny } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Edit appointment" };

export default async function EditAppointmentPage({ params }: Props) {
  const user = await requireAny("appointments.write.own", "appointments.write.all");
  const { id } = await params;
  const row = await prisma.appointment.findUnique({ where: { id } });
  if (!row || !canMutate(user, row.userId, "appointments.write.own", "appointments.write.all")) notFound();
  const assign = can(user, "appointments.write.all");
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
      <p className="kicker">Appointments</p>
      <h1>Edit {row.title}</h1>
      <AppointmentForm appointment={row} people={people} conditions={conditions} canAssign={assign} defaultOwnerId={row.userId} />
    </>
  );
}
