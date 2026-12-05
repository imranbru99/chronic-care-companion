import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Privacy"
        title="What this install keeps."
        lede="Steady Day stores accounts and the records you type in a SQLite file on this install."
      />
      <p>An account holds a name, email, password hash, optional phone, city, streak count, and role. A condition holds the name you typed, an optional start date, a note, and a status. A check-in holds a day, an energy number from 1 to 5, and a note. An appointment holds a title, date and time, place, status, and note.</p>
      <p>Sign-in uses an httpOnly cookie signed with jose. Passwords are hashed with bcrypt. The audit log records sign-in and edits, including the actor and a short detail string.</p>
      <p>Contact form messages are stored for the studio desk. Public journal posts and pricing are visible without an account. Check-ins and appointments are not public.</p>
      <p>This is not a medical record system and not a clinic chart. Do not type information here if you need a legal health record. CSV export downloads the rows you are allowed to see.</p>
      <p>Questions about this software: Imran Ahmed, me@imrandev.bd.</p>
    </div>
  );
}
