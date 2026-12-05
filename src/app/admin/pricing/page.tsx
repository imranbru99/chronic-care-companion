import { SavedNote } from "@/components/bits";
import { PlanForm } from "@/components/admin-forms";
import { prisma } from "@/lib/db";
import { one } from "@/lib/format";
import { deletePlan } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Pricing desk" };

export default async function PricingAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <p className="kicker">Pricing</p>
      <h1>Plans on the public page</h1>
      <SavedNote flag={one(query.saved)} text="Plan saved." />
      <SavedNote flag={one(query.deleted)} text="Plan removed." />
      <PlanForm />
      <div className="fields" style={{ marginTop: "1rem" }}>
        {plans.map((plan) => (
          <section key={plan.id} className="panel">
            <PlanForm plan={plan} />
            <form action={deletePlan}>
              <input type="hidden" name="id" value={plan.id} />
              <button className="btn btn-line" type="submit">Remove</button>
            </form>
          </section>
        ))}
      </div>
    </>
  );
}
