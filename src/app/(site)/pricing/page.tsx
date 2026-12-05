import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Pricing"
        title="Plans for a personal log, not a clinic."
        lede="Prices are for this software install. They do not buy medical advice, medicine changes, or a treatment plan."
      />
      <div className="plan-grid">
        {plans.map((plan) => (
          <article key={plan.id} className={plan.highlighted ? "card highlight" : "card"}>
            <h2>{plan.name}</h2>
            <p className="streak-num" style={{ fontSize: "2.6rem" }}>{plan.price}</p>
            <p className="muted">per {plan.period}</p>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("\n").filter(Boolean).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p>
        Ready to keep a day? <Link href="/register">Create an account</Link>.
      </p>
    </div>
  );
}
