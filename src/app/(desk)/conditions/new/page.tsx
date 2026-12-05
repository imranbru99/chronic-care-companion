import { ConditionForm } from "@/components/record-forms";
import { activePeople } from "@/lib/access";
import { can } from "@/lib/permissions";
import { requireAny } from "@/server/session";

export const metadata = { title: "New condition" };

export default async function NewConditionPage() {
  const user = await requireAny("conditions.write.own", "conditions.write.all");
  const people = can(user, "conditions.write.all") ? await activePeople() : [];
  return (
    <>
      <p className="kicker">Conditions</p>
      <h1>Type the condition name</h1>
      <p className="lede">Use the words you already say. This field is a label, not a diagnosis from Steady Day.</p>
      <ConditionForm people={people} canAssign={can(user, "conditions.write.all")} defaultOwnerId={user.id} />
    </>
  );
}
