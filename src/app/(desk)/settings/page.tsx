import { SavedNote } from "@/components/bits";
import { DeskSettingsForm } from "@/components/account-forms";
import { one } from "@/lib/format";
import { streakEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Preferences" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const flag = await streakEnabled();
  return (
    <>
      <p className="kicker">Preferences</p>
      <h1>How your day log behaves</h1>
      <SavedNote flag={one(query.saved)} text="Preferences saved." />
      <p>streakEnabled for this install is {flag ? "on" : "off"}. Only the studio settings page can change that flag. Your preference below only controls the in-app notice.</p>
      <DeskSettingsForm notifyOnStreak={user.notifyOnStreak} />
    </>
  );
}
