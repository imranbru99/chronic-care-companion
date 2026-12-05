import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="About"
        title="A companion for the name you type."
        lede="Steady Day is a personal log for one condition name, a daily energy check-in, and the appointment dates you want in one place."
      />
      <div className="prose">
        <p>
          People living with a long-running condition already keep scraps of paper, calendar alarms, and notes in a phone. Steady Day gives those three things a single quiet home. You type the condition name. You check in once a day. You file the next appointment. A streak counts how many days in a row include a check-in.
        </p>
        <p>
          The studio desk is for the people who look after this install: an admin and a staff account. Staff can help with logs, the journal, and the streak queue. Staff cannot edit role permissions and cannot delete accounts. That split is stored in the permission table, not only in the buttons.
        </p>
        <p>
          Steady Day is not a clinic, not a device, and not a place that changes medicines or writes treatment plans. If you need care, talk with the clinician you already trust. This software only remembers what you entered.
        </p>
        <p>
          The project is maintained by Imran Ahmed. Write to me@imrandev.bd or visit https://github.com/imranbru99.
        </p>
      </div>
    </div>
  );
}
