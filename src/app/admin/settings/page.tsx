import { SavedNote } from "@/components/bits";
import { SettingsForm } from "@/components/admin-forms";
import { one } from "@/lib/format";
import { getSetting, publicBrand, streakEnabled } from "@/lib/settings";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [brand, line, flag] = await Promise.all([publicBrand(), getSetting("studioLine", ""), streakEnabled()]);
  return (
    <>
      <p className="kicker">Settings</p>
      <h1>Install flags</h1>
      <SavedNote flag={one(query.saved)} text="Settings saved." />
      <p>streakEnabled gates the STREAK_COUNT job. Check-ins remain editable either way. The live streak on a person page is still computed from dates.</p>
      <SettingsForm companyName={brand.companyName} supportEmail={brand.supportEmail} studioLine={line} streakOn={flag} />
    </>
  );
}
