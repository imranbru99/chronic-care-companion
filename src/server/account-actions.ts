"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanText } from "@/lib/validators";
import { requireUser } from "@/server/session";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = cleanText(formData.get("name"), 80);
  const phone = cleanText(formData.get("phone"), 40);
  const city = cleanText(formData.get("city"), 80);
  if (name.length < 2) return { error: "Enter the name you want on the log." };

  await prisma.user.update({ where: { id: user.id }, data: { name, phone, city } });
  await writeAudit(user.id, "profile.update", "User", user.id, `Updated profile for ${user.email}.`);
  redirect("/profile?saved=1");
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(formData.get("current") || "");
  const next = String(formData.get("next") || "");
  if (next.length < 8 || next.length > 72) return { error: "Use a new password of 8 to 72 characters." };
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row) return { error: "That account is not available." };
  const match = await bcrypt.compare(current, row.passwordHash);
  if (!match) return { error: "The current password does not match." };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  await writeAudit(user.id, "profile.password", "User", user.id, "Changed password.");
  redirect("/profile?password=1");
}

export async function updateDeskSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const notifyOnStreak = formData.get("notifyOnStreak") === "on";
  await prisma.user.update({ where: { id: user.id }, data: { notifyOnStreak } });
  await writeAudit(user.id, "settings.desk", "User", user.id, `Streak notices ${notifyOnStreak ? "on" : "off"}.`);
  redirect("/settings?saved=1");
}

export async function markNotificationRead(formData: FormData) {
  const user = await requireUser();
  const id = cleanText(formData.get("id"), 40);
  await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { read: true } });
  redirect("/notifications");
}

export async function markAllNotificationsRead() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  redirect("/notifications?saved=1");
}
