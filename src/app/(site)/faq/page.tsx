import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = { title: "FAQ" };

const faqs = [
  ["Does Steady Day change my medicines?", "No. There is no medicine list, no dose field, and no instruction to start or stop anything."],
  ["Will it write a treatment plan?", "No. Notes stay as the sentences you typed. The app does not turn them into a plan."],
  ["What does the streak count?", "Consecutive calendar days that have a check-in. If today has one, the count starts today and walks backward. If today is empty and yesterday has one, the count starts yesterday. A gap resets the run."],
  ["Can I check in twice in one day?", "No. A day has one check-in. Open that row to change the energy or the note."],
  ["What is streakEnabled?", "A setting flag. When it is off, the STREAK_COUNT job refuses to store a new count. The check-ins themselves stay on the log."],
  ["What can staff do?", "Staff can edit logs, run jobs, and manage the journal. Staff cannot edit role permissions and cannot delete accounts."],
  ["Is energy a clinical score?", "No. 1 to 5 is a personal scale. Read the energy page for the words we use next to each number."],
  ["Where is the data?", "SQLite on this install. Export CSV from the day log if you want a file."],
];

export default function FaqPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro kicker="FAQ" title="Questions people ask before they log a day." />
      <div className="fields">
        {faqs.map(([question, answer]) => (
          <article key={question} className="card">
            <h2>{question}</h2>
            <p>{answer}</p>
          </article>
        ))}
      </div>
      <p>
        Still curious? <Link href="/contact">Write to the studio</Link>.
      </p>
    </div>
  );
}
