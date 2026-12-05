"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueStreakCount, processDueJobs } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import { streakEnabled } from "@/lib/settings";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, slugify, validEmail } from "@/lib/validators";
import { requirePermission, requireUser } from "@/server/session";

function staffMayTouch(actorRole: string, targetRole: string) {
  if (actorRole === "ADMIN") return true;
  return targetRole !== "ADMIN";
}

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("users.write");
  const id = cleanText(formData.get("id"), 40);
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const phone = cleanText(formData.get("phone"), 40);
  const city = cleanText(formData.get("city"), 80);
  const roleId = cleanText(formData.get("roleId"), 40);
  const password = String(formData.get("password") || "");
  const active = formData.get("active") === "on";
  const notifyOnStreak = formData.get("notifyOnStreak") === "on";

  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "Choose a role." };
  if (!staffMayTouch(actor.role, role.name)) return { error: "Staff cannot assign the admin role." };

  if (id) {
    const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!existing) return { error: "That account is gone." };
    if (!staffMayTouch(actor.role, existing.role.name)) return { error: "Staff cannot edit an admin account." };
    const emailOwner = await prisma.user.findUnique({ where: { email } });
    if (emailOwner && emailOwner.id !== id) return { error: "That email is already in use." };
    if (existing.role.name === "ADMIN" && role.name !== "ADMIN") {
      const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true } });
      if (admins <= 1) return { error: "Keep at least one admin account." };
    }
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        city,
        roleId,
        active,
        notifyOnStreak,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
    });
    await writeAudit(actor.id, "user.update", "User", id, email);
    redirect(`/admin/users/${id}?saved=1`);
  }

  if (password.length < 8 || password.length > 72) return { error: "Set a password of 8 to 72 characters." };
  const emailOwner = await prisma.user.findUnique({ where: { email } });
  if (emailOwner) return { error: "That email is already in use." };
  const created = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      city,
      roleId,
      active,
      notifyOnStreak,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  await writeAudit(actor.id, "user.create", "User", created.id, email);
  redirect(`/admin/users/${created.id}?saved=1`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requirePermission("users.delete");
  const id = cleanText(formData.get("id"), 40);
  if (formData.get("confirm") !== "on") redirect(`/admin/users/${id}?error=confirm`);
  if (id === actor.id) redirect(`/admin/users/${id}?error=self`);
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) redirect("/admin/users");
  if (existing.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true } });
    if (admins <= 1) redirect(`/admin/users/${id}?error=last-admin`);
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, existing.email);
  redirect("/admin/users?deleted=1");
}

export async function saveRolePermissions(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("roles.write");
  const roleId = cleanText(formData.get("roleId"), 40);
  const description = cleanText(formData.get("description"), 400);
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "That role is gone." };
  if (description.length < 8) return { error: "Describe the role in a sentence." };
  const selected = formData.getAll("permissionId").map((value) => String(value));
  const permissions = await prisma.permission.findMany({ where: { id: { in: selected } } });
  if (role.name === "ADMIN") {
    const keys = new Set(permissions.map((item) => item.key));
    if (!keys.has("roles.write") || !keys.has("users.delete")) {
      return { error: "The admin role keeps roles.write and users.delete so the install cannot lock itself." };
    }
  }
  await prisma.role.update({ where: { id: roleId }, data: { description } });
  await prisma.rolePermission.deleteMany({ where: { roleId } });
  if (permissions.length) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId, permissionId: permission.id })),
    });
  }
  await writeAudit(actor.id, "role.update", "Role", roleId, role.name);
  redirect(`/admin/roles/${roleId}?saved=1`);
}

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("settings.write");
  const companyName = cleanText(formData.get("companyName"), 80) || "Steady Day";
  const supportEmail = cleanEmail(formData.get("supportEmail"));
  const studioLine = cleanText(formData.get("studioLine"), 180);
  const enabled = formData.get("streakEnabled") === "on" ? "true" : "false";
  if (!validEmail(supportEmail)) return { error: "Enter a valid support email." };
  const pairs = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["studioLine", studioLine],
    ["streakEnabled", enabled],
  ] as const;
  for (const [key, value] of pairs) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", "streakEnabled", `streakEnabled=${enabled}`);
  redirect("/admin/settings?saved=1");
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("blog.write");
  const id = cleanText(formData.get("id"), 40);
  const title = cleanText(formData.get("title"), 140);
  const excerpt = cleanText(formData.get("excerpt"), 280);
  const content = cleanText(formData.get("content"), 12000);
  const authorName = cleanText(formData.get("authorName"), 80);
  const slugInput = cleanText(formData.get("slug"), 80);
  const published = formData.get("published") === "on";
  if (title.length < 4) return { error: "Add a title." };
  if (excerpt.length < 12) return { error: "Add a short excerpt." };
  if (content.length < 40) return { error: "Write the post before saving." };
  if (authorName.length < 2) return { error: "Add the author name." };
  const slug = slugify(slugInput || title);
  const clash = await prisma.blogPost.findUnique({ where: { slug } });
  if (clash && clash.id !== id) return { error: "That slug is already used." };
  if (id) {
    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) return { error: "That post is gone." };
    await prisma.blogPost.update({
      where: { id },
      data: { title, excerpt, content, authorName, slug, published },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, slug);
    redirect(`/admin/blog/${id}?saved=1`);
  }
  const created = await prisma.blogPost.create({
    data: { title, excerpt, content, authorName, slug, published },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", created.id, slug);
  redirect(`/admin/blog/${created.id}?saved=1`);
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = cleanText(formData.get("id"), 40);
  if (formData.get("confirm") !== "on") redirect(`/admin/blog/${id}?error=confirm`);
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) redirect("/admin/blog");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, existing.slug);
  redirect("/admin/blog?deleted=1");
}

export async function saveTestimonial(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.write");
  const id = cleanText(formData.get("id"), 40);
  const name = cleanText(formData.get("name"), 80);
  const role = cleanText(formData.get("role"), 80);
  const quote = cleanText(formData.get("quote"), 500);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const published = formData.get("published") === "on";
  if (name.length < 2 || role.length < 2 || quote.length < 12) return { error: "Name, role, and quote are required." };
  if (!Number.isInteger(sortOrder)) return { error: "Sort order is a whole number." };
  if (id) {
    await prisma.testimonial.update({ where: { id }, data: { name, role, quote, sortOrder, published } });
    await writeAudit(actor.id, "testimonial.update", "Testimonial", id, name);
  } else {
    const created = await prisma.testimonial.create({ data: { name, role, quote, sortOrder, published } });
    await writeAudit(actor.id, "testimonial.create", "Testimonial", created.id, name);
  }
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = cleanText(formData.get("id"), 40);
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Removed a quote.");
  redirect("/admin/testimonials?deleted=1");
}

export async function savePlan(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.write");
  const id = cleanText(formData.get("id"), 40);
  const name = cleanText(formData.get("name"), 80);
  const price = cleanText(formData.get("price"), 40);
  const period = cleanText(formData.get("period"), 40);
  const description = cleanText(formData.get("description"), 240);
  const features = cleanText(formData.get("features"), 1200);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const highlighted = formData.get("highlighted") === "on";
  if (name.length < 2 || price.length < 1 || description.length < 8) return { error: "Name, price, and description are required." };
  if (!Number.isInteger(sortOrder)) return { error: "Sort order is a whole number." };
  const data = { name, price, period, description, features, sortOrder, highlighted };
  if (id) {
    await prisma.pricingPlan.update({ where: { id }, data });
    await writeAudit(actor.id, "plan.update", "PricingPlan", id, name);
  } else {
    const created = await prisma.pricingPlan.create({ data });
    await writeAudit(actor.id, "plan.create", "PricingPlan", created.id, name);
  }
  redirect("/admin/pricing?saved=1");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = cleanText(formData.get("id"), 40);
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Removed a plan.");
  redirect("/admin/pricing?deleted=1");
}

export async function saveMedia(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("content.write");
  const name = cleanText(formData.get("name"), 80);
  const path = cleanText(formData.get("path"), 180);
  const mime = cleanText(formData.get("mime"), 80);
  const note = cleanText(formData.get("note"), 240);
  if (name.length < 2 || !path.startsWith("/")) return { error: "Name and a site path starting with / are required." };
  if (!mime.includes("/")) return { error: "Enter a mime type such as image/svg+xml." };
  const created = await prisma.mediaAsset.create({ data: { name, path, mime, note } });
  await writeAudit(actor.id, "media.create", "MediaAsset", created.id, path);
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = cleanText(formData.get("id"), 40);
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Removed a media row.");
  redirect("/admin/media?deleted=1");
}

export async function deleteMessage(formData: FormData) {
  const actor = await requirePermission("messages.read");
  const id = cleanText(formData.get("id"), 40);
  if (formData.get("confirm") !== "on") redirect(`/admin/contacts/${id}?error=confirm`);
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit(actor.id, "contact.delete", "ContactMessage", id, "Removed a message.");
  redirect("/admin/contacts?deleted=1");
}

export async function processJobQueue() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "job.process",
    "Job",
    null,
    `Processed ${summary.processed}, completed ${summary.completed}, failed ${summary.failed}.`,
  );
  redirect(`/admin/jobs?processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}

export async function enqueueStreak(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  if (!(await streakEnabled())) redirect("/admin/jobs?error=flag");
  const userId = cleanText(formData.get("userId"), 40);
  const person = await prisma.user.findFirst({ where: { id: userId, active: true } });
  if (!person) redirect("/admin/jobs?error=person");
  await enqueueStreakCount(person.id, actor.id);
  await writeAudit(actor.id, "job.enqueue", "Job", null, `Queued STREAK_COUNT for ${person.email}.`);
  redirect("/admin/jobs?queued=1");
}

export async function enqueueEveryStreak() {
  const actor = await requirePermission("jobs.process");
  if (!(await streakEnabled())) redirect("/admin/jobs?error=flag");
  const people = await prisma.user.findMany({ where: { active: true }, select: { id: true } });
  for (const person of people) {
    await enqueueStreakCount(person.id, actor.id);
  }
  await writeAudit(actor.id, "job.enqueue_all", "Job", null, `Queued STREAK_COUNT for ${people.length} accounts.`);
  redirect("/admin/jobs?queued=1");
}

export async function assertCan(permission: string) {
  const actor = await requireUser();
  if (!can(actor, permission)) redirect("/forbidden");
  return actor;
}
