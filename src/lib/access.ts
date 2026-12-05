import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";

export function canMutate(user: SessionUser, ownerId: string, ownKey: string, allKey: string) {
  if (can(user, allKey)) return true;
  return can(user, ownKey) && user.id === ownerId;
}

export function canView(user: SessionUser, ownerId: string, ownKey: string, allKey: string) {
  if (can(user, allKey)) return true;
  return can(user, ownKey) && user.id === ownerId;
}

export function scopeWhere(user: SessionUser, allKey: string): { userId?: string } {
  if (can(user, allKey)) return {};
  return { userId: user.id };
}

export async function resolveOwnerId(actor: SessionUser, requested: string, allKey: string) {
  if (!can(actor, allKey)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}

export async function conditionBelongs(conditionId: string, ownerId: string) {
  if (!conditionId) return true;
  const row = await prisma.condition.findFirst({ where: { id: conditionId, userId: ownerId }, select: { id: true } });
  return Boolean(row);
}
