"use client";

import { useActionState } from "react";
import { changePassword, updateDeskSettings, updateProfile } from "@/server/account-actions";
import type { FormState } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function ProfileForm({ name, phone, city }: { name: string; phone: string; city: string }) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} maxLength={80} />
      </label>
      <div className="inline-fields">
        <label>
          Phone
          <input name="phone" defaultValue={phone} maxLength={40} />
        </label>
        <label>
          City
          <input name="city" defaultValue={city} maxLength={80} />
        </label>
      </div>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Updating…" : "Change password"}
      </button>
    </form>
  );
}

export function DeskSettingsForm({ notifyOnStreak }: { notifyOnStreak: boolean }) {
  const [state, action, pending] = useActionState(updateDeskSettings, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label className="confirm">
        <input type="checkbox" name="notifyOnStreak" defaultChecked={notifyOnStreak} />
        <span>Leave an in-app notice when STREAK_COUNT stores a new streak sentence.</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save preferences"}
      </button>
    </form>
  );
}
