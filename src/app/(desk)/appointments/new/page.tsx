import { AppointmentForm } from "@/components/record-forms";
import { activePeople } from "@/lib/access";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireAny } from "@/server/session";

export const metadata = { title: "New appointment" };

export default async function NewAppointmentPage() {
  const user = await requireAny("appointments.write.own", "appointments.write.all");
  const assign = can(user, "appointments.write.all");
  const [people, conditions] = await Promise.all([
    assign ? activePeople() : Promise.resolve([]),
    prisma.condition.findMany({
      where: assign ? {} : { userId: user.id },
      select: { id: true, name: true, userId: true },
      orderBy: { name: "asc" },
    }),
  ]);
  return (
    <>
      <p className="kicker">Appointments</p>
      <h1>Save a date</h1>
      <p className="lede">Title, place, and time are enough. The log will not tell you what to discuss.</p>
      <AppointmentForm people={people} conditions={conditions} canAssign={assign} defaultOwnerId={user.id} />
    </>
  );
}
