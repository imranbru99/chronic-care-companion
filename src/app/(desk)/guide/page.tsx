import Link from "next/link";

export const metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <>
      <p className="kicker">Guide</p>
      <h1>How to keep a day without turning it into a plan</h1>
      <div className="prose">
        <p>Name the condition in the words you use. You can pause that name later. Pausing hides nothing from old check-ins. It only marks the name as not currently tracking.</p>
        <p>Check in once for a calendar day. Energy is 1 drained, 2 low, 3 even, 4 lifted, 5 bright. Those words are reminders, not a scale from a clinic. The note can be one sentence. Do not use it as a list of medicines. This app will not read a dose out of it.</p>
        <p>Appointment dates are reminders of when and where. Status moves from planned to kept or missed after the day. The status is your record of attendance, not a judgment.</p>
        <p>A streak counts consecutive days with a check-in. Today counts if it has a row. If today is empty, yesterday can still hold the run. The day before a gap is where the count stops. STREAK_COUNT stores that number on your account when streakEnabled is on. If the flag is off, the live count on the streak page still uses the dates, and the stored number stays as it was.</p>
        <p>Print a check-in if you want your own words on paper. The printout is still not a treatment plan.</p>
      </div>
      <p className="actions">
        <Link className="btn" href="/check-ins/new">Check in</Link>
        <Link className="btn btn-line" href="/streak">See the streak</Link>
      </p>
    </>
  );
}
