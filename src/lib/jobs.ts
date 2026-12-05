import type { PrismaClient } from "@prisma/client";
import { JOB_TYPE } from "./constants";
import { decideLot } from "./decide";
import { prisma } from "./db";

const FAIL_TITLE = "Lot failed inspection";

export async function applyLotDecision(db: PrismaClient, lotId: string, actorId: string | null) {
  const setting = await db.setting.findUnique({ where: { key: "inspectEnabled" } });
  const enabled = (setting?.value ?? "true") === "true";
  const lot = await db.lot.findUnique({
    where: { id: lotId },
    include: { checks: true, photos: true, inspector: true, result: true },
  });
  if (!lot) throw new Error("Lot was not found for the decision.");

  if (!enabled) {
    const detail = `Inspection decisions are turned off. ${lot.code} was left unchanged.`;
    await db.auditLog.create({
      data: {
        actorId,
        action: "lot.decide_skipped",
        entity: "Lot",
        entityId: lot.id,
        detail,
      },
    });
    return detail;
  }

  const decision = decideLot(lot.checks, lot.photos);
  const reasons = decision.reasons.join("\n");
  const decidedAt = new Date();

  if (lot.result) {
    await db.inspectionResult.update({
      where: { id: lot.result.id },
      data: { status: decision.status, reasons, decidedAt },
    });
  } else {
    await db.inspectionResult.create({
      data: { lotId: lot.id, status: decision.status, reasons, decidedAt },
    });
  }

  await db.lot.update({ where: { id: lot.id }, data: { status: decision.status } });

  const summary =
    decision.status === "pass"
      ? `${lot.code} passed. ${decision.reasons[0]}`
      : `${lot.code} failed. ${decision.reasons.join(" ")}`;

  if (decision.status === "fail") {
    const recipients = await db.user.findMany({
      where: {
        active: true,
        notifyOnFail: true,
        OR: [{ id: lot.inspectorId }, { role: { name: { in: ["ADMIN", "STAFF"] } } }],
      },
      select: { id: true },
    });
    const body = decision.reasons.join(" ").slice(0, 2000);
    for (const recipient of recipients) {
      const existing = await db.notification.findFirst({
        where: { userId: recipient.id, lotId: lot.id, title: FAIL_TITLE, read: false },
      });
      if (!existing) {
        await db.notification.create({
          data: { userId: recipient.id, lotId: lot.id, title: FAIL_TITLE, body },
        });
      }
    }
  }

  await db.auditLog.create({
    data: {
      actorId,
      action: decision.status === "pass" ? "lot.pass" : "lot.fail",
      entity: "Lot",
      entityId: lot.id,
      detail: summary.slice(0, 2000),
    },
  });

  return summary;
}

export async function enqueueLotDecision(lotId: string, createdById: string) {
  const existing = await prisma.job.findFirst({
    where: { type: JOB_TYPE, lotId, status: "pending" },
  });
  if (existing) return existing;
  return prisma.job.create({
    data: {
      type: JOB_TYPE,
      payload: JSON.stringify({ lotId }),
      status: "pending",
      runAt: new Date(),
      lotId,
      createdById,
    },
  });
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== JOB_TYPE) {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  let lotId = "";
  try {
    const parsed = JSON.parse(payload) as { lotId?: string };
    lotId = parsed.lotId ?? "";
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!lotId) throw new Error("Job payload is missing lotId.");
  return applyLotDecision(prisma, lotId, actorId);
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
