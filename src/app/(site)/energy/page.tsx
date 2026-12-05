import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { ENERGY } from "@/lib/energy";

export const metadata: Metadata = { title: "Energy scale" };

export default function EnergyPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Energy"
        title="A personal 1 to 5, not a clinical score."
        lede="You pick the number that matches the day. Steady Day does not score you, and it does not tell you what the number should be tomorrow."
      />
      <div className="fields">
        {ENERGY.map((item) => (
          <article key={item.value} className="card">
            <h2>
              {item.value} · {item.label}
            </h2>
            <p>{item.hint}</p>
          </article>
        ))}
      </div>
      <p>The same number can mean different things on different weeks. The note next to it is the part you will actually reread. <Link href="/how-it-works">See how a check-in is saved</Link>.</p>
    </div>
  );
}
