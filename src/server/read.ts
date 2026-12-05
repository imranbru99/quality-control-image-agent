import { notFound } from "next/navigation";
import { canReadLot, lotInclude, lotWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export async function readableLot(id: string) {
  const user = await requireUser();
  const lot = await prisma.lot.findUnique({ where: { id }, include: lotInclude });
  if (!lot || !canReadLot(user, lot.inspectorId)) notFound();
  return { user, lot };
}

export async function listLots(userId: string, roleSeesAll: boolean, status?: string, q?: string) {
  return prisma.lot.findMany({
    where: {
      ...(roleSeesAll ? {} : { inspectorId: userId }),
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { code: { contains: q } },
              { product: { contains: q } },
              { sku: { contains: q } },
            ],
          }
        : {}),
    },
    include: { inspector: { select: { name: true } }, result: true },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
}

export { lotWhere };
