import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Disclaimer"
        title="Steady Day is not medical advice."
        lede="Read this before you treat the log as anything other than your own notes."
      />
      <p>Steady Day does not diagnose, treat, or monitor a disease. It does not change medicines. It does not give treatment plans. It does not replace a clinician, a pharmacist, or an emergency service.</p>
      <p>Energy numbers are labels you pick. A streak is a count of days with a saved check-in. Appointment rows are dates you typed. If a note worries you, take that worry to a qualified person. Do not wait for this app to interpret it. It will not.</p>
      <p>If you think you are in danger, contact local emergency services. Do not use the contact form for urgent care.</p>
    </div>
  );
}
