import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = { title: "How it works" };

const steps = [
  ["Type a condition name", "Use the words you already say. Add a start date only if you want one. Pause the name when you are not tracking it."],
  ["Check in once a day", "Pick energy from 1 to 5 and write a note. The day cannot be in the future. One row per day."],
  ["File appointment dates", "Save the title, place, and time you need to remember. Later, mark the visit planned, kept, or missed."],
  ["Read the streak", "The streak is the length of the current run of days with a check-in. A missed day ends that run."],
  ["Let STREAK_COUNT store it", "The job writes the count onto the account when streakEnabled is true. You can still see the live count from the check-in dates."],
];

export default function HowPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="How it works"
        title="Five steps, and then the day is logged."
        lede="Nothing in these steps asks you to change a medicine or follow a treatment plan."
      />
      <ol className="fields">
        {steps.map(([title, body], index) => (
          <li key={title} className="card">
            <p className="kicker">Step {index + 1}</p>
            <h2>{title}</h2>
            <p>{body}</p>
          </li>
        ))}
      </ol>
      <p>
        <Link href="/energy">Energy scale</Link> · <Link href="/rhythm">A sample day</Link> · <Link href="/disclaimer">Disclaimer</Link>
      </p>
    </div>
  );
}
