import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = { title: "Features" };

const features = [
  ["Condition name", "A short name you type, an optional start date, a note, and a status of tracking or paused."],
  ["Daily check-in", "One row per person per day. Energy is a whole number from 1 to 5. The note is free text."],
  ["Appointment dates", "Title, date, time, place, and a status of planned, kept, or missed. Attach a condition if you want."],
  ["Streak", "Consecutive days that contain a check-in, counting back from today, or from yesterday if today is still open."],
  ["STREAK_COUNT", "A job in the Job table stores the streak on the account when the streakEnabled flag is on."],
  ["CSV", "Download your own check-ins and appointments. Staff and admin can download the whole install."],
  ["Notices", "An in-app note after a streak is stored, if you leave that preference on."],
  ["Studio roles", "Admin, staff, and member. Permissions sit on roles. Audit rows record sign-in and edits."],
  ["Journal and pricing", "Public posts, quotes, and plans are editable from the studio without a deploy."],
];

export default function FeaturesPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Features"
        title="What the day log actually stores."
        lede="Each feature is a record you can open, edit, and export. None of them recommend a medicine or a treatment."
      />
      <div className="card-grid">
        {features.map(([title, body]) => (
          <article key={title} className="card">
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
      <p>
        Read the <Link href="/energy">energy scale</Link> and <Link href="/rhythm">a sample day</Link> before you sign in.
      </p>
    </div>
  );
}
