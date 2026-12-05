import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";

export function seesAllLots(user: SessionUser) {
  return can(user, "lots.read.all");
}

export function canWriteAllLots(user: SessionUser) {
  return can(user, "lots.write.all");
}

export function lotWhere(user: SessionUser): Prisma.LotWhereInput {
  return seesAllLots(user) ? {} : { inspectorId: user.id };
}

export function canReadLot(user: SessionUser, inspectorId: string) {
  if (seesAllLots(user)) return true;
  return can(user, "lots.read.own") && user.id === inspectorId;
}

export function canWriteLot(user: SessionUser, inspectorId: string) {
  if (canWriteAllLots(user)) return true;
  return can(user, "lots.write.own") && user.id === inspectorId;
}

export function canDecideLot(user: SessionUser, inspectorId: string) {
  if (!can(user, "lots.decide")) return false;
  return canReadLot(user, inspectorId);
}

export async function resolveInspectorId(actor: SessionUser, requested: string) {
  if (!canWriteAllLots(actor)) return actor.id;
  const id = requested || actor.id;
  const inspector = await prisma.user.findFirst({ where: { id, active: true } });
  return inspector?.id ?? null;
}

export async function activeInspectors() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}

export const lotInclude = {
  inspector: { select: { id: true, name: true, email: true } },
  checks: { orderBy: [{ sortOrder: "asc" as const }, { createdAt: "asc" as const }] },
  photos: { orderBy: { createdAt: "asc" as const } },
  result: true,
};
