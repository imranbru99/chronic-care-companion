import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = { title: "A sample day" };

export default function RhythmPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Rhythm"
        title="What one ordinary day looks like in the log."
        lede="This is a story about using the software. It is not a story about getting better, and it is not a plan of care."
      />
      <p>Nora opens Steady Day after breakfast. The condition name on the log is the one she typed years ago: asthma she has had since school. She does not edit the name today. She adds a check-in for this calendar day, chooses energy 3, and writes that she walked to the post box. The note is a memory, not an instruction.</p>
      <p>She looks at the next appointment, a clinic conversation filed for a Tuesday morning, with the place she typed. She does not ask the app what to discuss. If she wants a reminder of her own words, she can print the check-in note and take the paper with her.</p>
      <p>The streak shows five because the previous four days also have a check-in. If she skips tomorrow, the next count starts over. The older notes stay. The streak is only the current run of days.</p>
      <p>
        <Link href="/register">Open a log</Link> when you want the same shape for your own days.
      </p>
    </div>
  );
}
