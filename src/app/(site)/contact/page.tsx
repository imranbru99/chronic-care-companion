import type { Metadata } from "next";
import { PageIntro, SavedNote } from "@/components/bits";
import { ContactForm } from "@/components/auth-forms";
import { one } from "@/lib/format";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [user, brand, query] = await Promise.all([getSessionUser(), publicBrand(), searchParams]);
  return (
    <div className="wrap" style={{ padding: "2rem 0 3rem", maxWidth: 720 }}>
      <PageIntro
        kicker="Contact"
        title="Write to the studio."
        lede={`Product mail goes to ${brand.supportEmail}. Software questions can also go to Imran Ahmed at me@imrandev.bd.`}
      />
      <SavedNote flag={one(query.sent)} text="Message received. It is stored for the studio desk. It is not a request for medical advice." />
      <ContactForm name={user?.name || ""} email={user?.email || ""} />
    </div>
  );
}
