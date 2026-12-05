import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Terms"
        title="A personal log, with plain limits."
        lede="By creating an account you agree that Steady Day stores text you type and does not provide care."
      />
      <p>You are responsible for the condition name, notes, and appointment details you enter. The app will not rewrite them into a treatment plan and will not tell you to start, stop, or change a medicine.</p>
      <p>Energy from 1 to 5 is your own scale. A streak is a count of consecutive days with a check-in. Neither number is a clinical score.</p>
      <p>Staff may edit logs on this install if their role allows it. Staff cannot edit role permissions and cannot delete accounts. Admins can. Do not share an admin password.</p>
      <p>The service can be withdrawn from a local install by the person who runs it. Export CSV copies while you still have access if you want a file of your own rows.</p>
      <p>Software contact: Imran Ahmed, me@imrandev.bd, https://github.com/imranbru99.</p>
    </div>
  );
}
