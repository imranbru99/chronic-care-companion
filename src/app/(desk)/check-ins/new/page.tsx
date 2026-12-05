import { CheckInForm } from "@/components/record-forms";
import { activePeople } from "@/lib/access";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireAny } from "@/server/session";

export const metadata = { title: "New check-in" };

export default async function NewCheckInPage() {
  const user = await requireAny("checkins.write.own", "checkins.write.all");
  const assign = can(user, "checkins.write.all");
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
      <p className="kicker">Check-in</p>
      <h1>Log energy for one day</h1>
      <p className="lede">Pick 1 to 5 and write a note if you want. One check-in per person per day. This is not a treatment step.</p>
      <CheckInForm people={people} conditions={conditions} canAssign={assign} defaultOwnerId={user.id} />
    </>
  );
}
