"use client";

import { useActionState } from "react";
import { savePlan, savePost, saveRolePermissions, saveSettings, saveTestimonial, saveUser, saveMedia } from "@/server/admin-actions";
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

export function UserForm({
  user,
  roles,
  actorRole,
}: {
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    city: string;
    active: boolean;
    notifyOnStreak: boolean;
    roleId: string;
  };
  roles: Array<{ id: string; name: string }>;
  actorRole: string;
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  const choices = actorRole === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <label>
        Name
        <input name="name" required minLength={2} defaultValue={user?.name || ""} />
      </label>
      <label>
        Email
        <input name="email" type="email" required defaultValue={user?.email || ""} />
      </label>
      <div className="inline-fields">
        <label>
          Phone
          <input name="phone" defaultValue={user?.phone || ""} />
        </label>
        <label>
          City
          <input name="city" defaultValue={user?.city || ""} />
        </label>
      </div>
      <label>
        Role
        <select name="roleId" defaultValue={user?.roleId || choices[0]?.id}>
          {choices.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {user ? "New password, leave blank to keep the current one" : "Password"}
        <input name="password" type="password" minLength={user ? undefined : 8} maxLength={72} required={!user} />
      </label>
      <label className="confirm">
        <input type="checkbox" name="active" defaultChecked={user ? user.active : true} />
        <span>Account is active</span>
      </label>
      <label className="confirm">
        <input type="checkbox" name="notifyOnStreak" defaultChecked={user ? user.notifyOnStreak : true} />
        <span>In-app notice after a streak count</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save account"}
      </button>
    </form>
  );
}

export function RoleForm({
  role,
  permissions,
  selected,
}: {
  role: { id: string; name: string; description: string };
  permissions: Array<{ id: string; key: string; name: string; description: string }>;
  selected: string[];
}) {
  const [state, action, pending] = useActionState(saveRolePermissions, initial);
  const held = new Set(selected);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="roleId" value={role.id} />
      <p>
        <strong>{role.name}</strong>
      </p>
      <label>
        Description
        <textarea name="description" required minLength={8} defaultValue={role.description} />
      </label>
      <div className="check-list">
        {permissions.map((permission) => (
          <label key={permission.id}>
            <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={held.has(permission.id)} />
            <span>
              <strong>{permission.name}</strong> · {permission.key}
              <br />
              <span className="muted">{permission.description}</span>
            </span>
          </label>
        ))}
      </div>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save role"}
      </button>
    </form>
  );
}

export function SettingsForm({
  companyName,
  supportEmail,
  studioLine,
  streakOn,
}: {
  companyName: string;
  supportEmail: string;
  studioLine: string;
  streakOn: boolean;
}) {
  const [state, action, pending] = useActionState(saveSettings, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Company name
        <input name="companyName" defaultValue={companyName} required />
      </label>
      <label>
        Support email
        <input name="supportEmail" type="email" defaultValue={supportEmail} required />
      </label>
      <label>
        Studio line
        <input name="studioLine" defaultValue={studioLine} maxLength={180} />
      </label>
      <label className="confirm">
        <input type="checkbox" name="streakEnabled" defaultChecked={streakOn} />
        <span>streakEnabled. When this is off, STREAK_COUNT refuses to store a new count.</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}

export function PostForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <label>
        Title
        <input name="title" required defaultValue={post?.title || ""} />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={post?.slug || ""} placeholder="Leave blank to build one from the title" />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" required defaultValue={post?.excerpt || ""} />
      </label>
      <label>
        Body
        <textarea name="content" required defaultValue={post?.content || ""} style={{ minHeight: "16rem" }} />
      </label>
      <label>
        Author
        <input name="authorName" required defaultValue={post?.authorName || ""} />
      </label>
      <label className="confirm">
        <input type="checkbox" name="published" defaultChecked={post?.published ?? false} />
        <span>Published on the public journal</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}

export function TestimonialForm({
  item,
}: {
  item?: { id: string; name: string; role: string; quote: string; sortOrder: number; published: boolean };
}) {
  const [state, action, pending] = useActionState(saveTestimonial, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <div className="inline-fields">
        <label>
          Name
          <input name="name" required defaultValue={item?.name || ""} />
        </label>
        <label>
          Role
          <input name="role" required defaultValue={item?.role || ""} />
        </label>
      </div>
      <label>
        Quote
        <textarea name="quote" required defaultValue={item?.quote || ""} />
      </label>
      <label>
        Sort order
        <input name="sortOrder" type="number" defaultValue={item?.sortOrder ?? 0} />
      </label>
      <label className="confirm">
        <input type="checkbox" name="published" defaultChecked={item ? item.published : true} />
        <span>Show on the public site</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : item ? "Update quote" : "Add quote"}
      </button>
    </form>
  );
}

export function PlanForm({
  plan,
}: {
  plan?: {
    id: string;
    name: string;
    price: string;
    period: string;
    description: string;
    features: string;
    sortOrder: number;
    highlighted: boolean;
  };
}) {
  const [state, action, pending] = useActionState(savePlan, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {plan ? <input type="hidden" name="id" value={plan.id} /> : null}
      <div className="inline-fields">
        <label>
          Name
          <input name="name" required defaultValue={plan?.name || ""} />
        </label>
        <label>
          Price
          <input name="price" required defaultValue={plan?.price || ""} />
        </label>
      </div>
      <div className="inline-fields">
        <label>
          Period
          <input name="period" defaultValue={plan?.period || "month"} />
        </label>
        <label>
          Sort order
          <input name="sortOrder" type="number" defaultValue={plan?.sortOrder ?? 0} />
        </label>
      </div>
      <label>
        Description
        <textarea name="description" required defaultValue={plan?.description || ""} />
      </label>
      <label>
        Features, one per line
        <textarea name="features" defaultValue={plan?.features || ""} />
      </label>
      <label className="confirm">
        <input type="checkbox" name="highlighted" defaultChecked={plan?.highlighted || false} />
        <span>Highlight this plan</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : plan ? "Update plan" : "Add plan"}
      </button>
    </form>
  );
}

export function MediaForm() {
  const [state, action, pending] = useActionState(saveMedia, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required />
      </label>
      <label>
        Path
        <input name="path" required placeholder="/marks/leaf.svg" />
      </label>
      <label>
        Mime
        <input name="mime" required placeholder="image/svg+xml" />
      </label>
      <label>
        Note
        <input name="note" />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Add media row"}
      </button>
    </form>
  );
}
