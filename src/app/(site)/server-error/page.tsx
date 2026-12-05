import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = { title: "Something went wrong" };

export default function ServerErrorPage() {
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Trouble"
        title="The day log could not finish that request."
        lede="This page explains a failure. It is not a medical alert, and it is not a diagnosis."
      />
      <p>Try the page again in a moment. If you were saving a check-in, open the check-in list before you create a second one for the same day.</p>
      <p>If the problem stays, write to me@imrandev.bd with the time and the page address. Do not send urgent health information through that mailbox.</p>
      <Link className="btn" href="/">
        Return home
      </Link>
    </div>
  );
}
