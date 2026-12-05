import { ErrorNote, SavedNote } from "@/components/bits";
import { PasswordForm, ProfileForm } from "@/components/account-forms";
import { one } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Profile" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <>
      <p className="kicker">Profile</p>
      <h1>{user.name}</h1>
      <SavedNote flag={one(query.saved)} text="Profile saved." />
      <SavedNote flag={one(query.password)} text="Password changed." />
      <p className="muted">{user.email} · {user.role}</p>
      <ProfileForm name={user.name} phone={user.phone} city={user.city} />
      <h2>Password</h2>
      <PasswordForm />
      <ErrorNote text="" />
    </>
  );
}
