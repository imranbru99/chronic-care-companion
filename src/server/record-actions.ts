"use server";

import { redirect } from "next/navigation";
import { canMutate, canView, conditionBelongs, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueStreakCount, processDueJobs } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import { streakEnabled } from "@/lib/settings";
import type { FormState } from "@/lib/types";
import { cleanText, parseAppointment, parseCheckIn, parseCondition } from "@/lib/validators";
import { requireAny, requireUser } from "@/server/session";

async function refreshStreak(userId: string, actorId: string) {
  if (!(await streakEnabled())) return;
  await enqueueStreakCount(userId, actorId);
  await processDueJobs();
}

export async function saveCondition(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireAny("conditions.write.own", "conditions.write.all");
  const parsed = parseCondition(formData);
  if (!parsed.ok) return parsed;
  const id = cleanText(formData.get("id"), 40);
  const ownerId = await resolveOwnerId(actor, String(formData.get("userId") || ""), "conditions.write.all");
  if (!ownerId) return { error: "Choose a person who still has an active account." };

  if (id) {
    const existing = await prisma.condition.findUnique({ where: { id } });
    if (!existing) return { error: "That condition is no longer on the log." };
    if (!canMutate(actor, existing.userId, "conditions.write.own", "conditions.write.all")) {
      return { error: "You cannot edit this condition." };
    }
    const nextOwner = can(actor, "conditions.write.all") ? ownerId : existing.userId;
    await prisma.condition.update({
      where: { id },
      data: { ...parsed.data, userId: nextOwner },
    });
    await writeAudit(actor.id, "condition.update", "Condition", id, parsed.data.name);
    redirect(`/conditions/${id}?saved=1`);
  }

  const created = await prisma.condition.create({ data: { ...parsed.data, userId: ownerId } });
  await writeAudit(actor.id, "condition.create", "Condition", created.id, parsed.data.name);
  redirect(`/conditions/${created.id}?saved=1`);
}

export async function deleteCondition(formData: FormData) {
  const actor = await requireUser();
  const id = cleanText(formData.get("id"), 40);
  if (formData.get("confirm") !== "on") redirect(`/conditions/${id}?error=confirm`);
  const existing = await prisma.condition.findUnique({ where: { id } });
  if (!existing) redirect("/conditions");
  if (!canMutate(actor, existing.userId, "conditions.write.own", "conditions.write.all")) redirect("/forbidden");
  await prisma.condition.delete({ where: { id } });
  await writeAudit(actor.id, "condition.delete", "Condition", id, existing.name);
  redirect("/conditions?deleted=1");
}

export async function saveCheckIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireAny("checkins.write.own", "checkins.write.all");
  const parsed = parseCheckIn(formData);
  if (!parsed.ok) return parsed;
  const id = cleanText(formData.get("id"), 40);
  const ownerId = await resolveOwnerId(actor, String(formData.get("userId") || ""), "checkins.write.all");
  if (!ownerId) return { error: "Choose a person who still has an active account." };
  if (!(await conditionBelongs(parsed.data.conditionId, ownerId))) {
    return { error: "That condition belongs to a different person." };
  }

  const clash = await prisma.checkIn.findUnique({
    where: { userId_day: { userId: ownerId, day: parsed.data.day } },
  });
  if (clash && clash.id !== id) {
    return { error: "That day already has a check-in. Open it to change the energy or the note." };
  }

  const data = {
    userId: ownerId,
    day: parsed.data.day,
    energy: parsed.data.energy,
    note: parsed.data.note,
    conditionId: parsed.data.conditionId || null,
  };

  if (id) {
    const existing = await prisma.checkIn.findUnique({ where: { id } });
    if (!existing) return { error: "That check-in is no longer on the log." };
    if (!canMutate(actor, existing.userId, "checkins.write.own", "checkins.write.all")) {
      return { error: "You cannot edit this check-in." };
    }
    if (!can(actor, "checkins.write.all")) data.userId = existing.userId;
    if (!(await conditionBelongs(parsed.data.conditionId, data.userId))) {
      return { error: "That condition belongs to a different person." };
    }
    await prisma.checkIn.update({ where: { id }, data });
    await writeAudit(actor.id, "checkin.update", "CheckIn", id, `Energy ${data.energy}`);
    await refreshStreak(data.userId, actor.id);
    redirect(`/check-ins/${id}?saved=1`);
  }

  const created = await prisma.checkIn.create({ data });
  await writeAudit(actor.id, "checkin.create", "CheckIn", created.id, `Energy ${data.energy}`);
  await refreshStreak(data.userId, actor.id);
  redirect(`/check-ins/${created.id}?saved=1`);
}

export async function deleteCheckIn(formData: FormData) {
  const actor = await requireUser();
  const id = cleanText(formData.get("id"), 40);
  if (formData.get("confirm") !== "on") redirect(`/check-ins/${id}?error=confirm`);
  const existing = await prisma.checkIn.findUnique({ where: { id } });
  if (!existing) redirect("/check-ins");
  if (!canMutate(actor, existing.userId, "checkins.write.own", "checkins.write.all")) redirect("/forbidden");
  await prisma.checkIn.delete({ where: { id } });
  await writeAudit(actor.id, "checkin.delete", "CheckIn", id, "Removed a check-in.");
  await refreshStreak(existing.userId, actor.id);
  redirect("/check-ins?deleted=1");
}

export async function saveAppointment(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireAny("appointments.write.own", "appointments.write.all");
  const parsed = parseAppointment(formData);
  if (!parsed.ok) return parsed;
  const id = cleanText(formData.get("id"), 40);
  const ownerId = await resolveOwnerId(actor, String(formData.get("userId") || ""), "appointments.write.all");
  if (!ownerId) return { error: "Choose a person who still has an active account." };
  if (!(await conditionBelongs(parsed.data.conditionId, ownerId))) {
    return { error: "That condition belongs to a different person." };
  }

  const data = {
    userId: ownerId,
    title: parsed.data.title,
    startsAt: parsed.data.startsAt,
    place: parsed.data.place,
    note: parsed.data.note,
    status: parsed.data.status,
    conditionId: parsed.data.conditionId || null,
  };

  if (id) {
    const existing = await prisma.appointment.findUnique({ where: { id } });
    if (!existing) return { error: "That appointment is no longer on the log." };
    if (!canMutate(actor, existing.userId, "appointments.write.own", "appointments.write.all")) {
      return { error: "You cannot edit this appointment." };
    }
    if (!can(actor, "appointments.write.all")) data.userId = existing.userId;
    if (!(await conditionBelongs(parsed.data.conditionId, data.userId))) {
      return { error: "That condition belongs to a different person." };
    }
    await prisma.appointment.update({ where: { id }, data });
    await writeAudit(actor.id, "appointment.update", "Appointment", id, data.title);
    redirect(`/appointments/${id}?saved=1`);
  }

  const created = await prisma.appointment.create({ data });
  await writeAudit(actor.id, "appointment.create", "Appointment", created.id, data.title);
  redirect(`/appointments/${created.id}?saved=1`);
}

export async function deleteAppointment(formData: FormData) {
  const actor = await requireUser();
  const id = cleanText(formData.get("id"), 40);
  if (formData.get("confirm") !== "on") redirect(`/appointments/${id}?error=confirm`);
  const existing = await prisma.appointment.findUnique({ where: { id } });
  if (!existing) redirect("/appointments");
  if (!canMutate(actor, existing.userId, "appointments.write.own", "appointments.write.all")) redirect("/forbidden");
  await prisma.appointment.delete({ where: { id } });
  await writeAudit(actor.id, "appointment.delete", "Appointment", id, existing.title);
  redirect("/appointments?deleted=1");
}

export async function queueOwnStreak() {
  const actor = await requireUser();
  if (!can(actor, "checkins.read.own") && !can(actor, "checkins.read.all")) redirect("/forbidden");
  if (!(await streakEnabled())) redirect("/streak?error=flag");
  await enqueueStreakCount(actor.id, actor.id);
  await processDueJobs();
  redirect("/streak?saved=1");
}

export async function guardRecord(actorId: string, ownerId: string, ownKey: string, allKey: string) {
  const actor = await requireUser();
  if (actor.id !== actorId) redirect("/login");
  if (!canView(actor, ownerId, ownKey, allKey)) redirect("/forbidden");
  return actor;
}
