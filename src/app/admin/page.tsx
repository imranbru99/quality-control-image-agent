import type { Metadata } from "next";
import Link from "next/link";
import { Kicker, Meter, Stamp } from "@/components/ui";
import { prisma } from "@/lib/db";
import { photoClears } from "@/lib/decide";
import { formatWhen } from "@/lib/format";
import { inspectEnabled } from "@/lib/settings";
import { requireStaff } from "@/server/session";

export const metadata: Metadata = { title: "Board" };

export default async function AdminHomePage() {
  const actor = await requireStaff();
  const [statusGroups, checkGroups, photos, pendingJobs, recentAudit, recentLots, enabled] = await Promise.all([
    prisma.lot.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.checkItem.groupBy({ by: ["result"], _count: { _all: true } }),
    prisma.photoMeta.findMany({ select: { width: true, height: true } }),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { actor: { select: { name: true } } } }),
    prisma.lot.findMany({ orderBy: { updatedAt: "desc" }, take: 5 }),
    inspectEnabled(),
  ]);
  const status = { open: 0, pass: 0, fail: 0 };
  for (const row of statusGroups) {
    if (row.status === "open" || row.status === "pass" || row.status === "fail") status[row.status] = row._count._all;
  }
  const checks = { pass: 0, fail: 0, na: 0 };
  for (const row of checkGroups) {
    if (row.result === "pass" || row.result === "fail" || row.result === "na") checks[row.result] = row._count._all;
  }
  const short = photos.filter((photo) => !photoClears(photo.width, photo.height)).length;
  const clear = photos.length - short;
  const maxStatus = Math.max(status.open, status.pass, status.fail, 1);
  const maxChecks = Math.max(checks.pass, checks.fail, checks.na, 1);

  return (
    <div>
      <Kicker index="Board" label={actor.name} />
      <h1 className="mt-2 font-display text-5xl uppercase">Plant board</h1>
      <p className="mt-3 text-sm">
        inspectEnabled is {enabled ? "on" : "off"}. {pendingJobs} job{pendingJobs === 1 ? "" : "s"} waiting.
      </p>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="ticket p-4">
          <h2 className="font-display text-3xl uppercase">Lots</h2>
          <div className="mt-3 grid gap-3">
            <Meter label="Open" value={status.open} max={maxStatus} />
            <Meter label="Pass" value={status.pass} max={maxStatus} />
            <Meter label="Fail" value={status.fail} max={maxStatus} />
          </div>
        </section>
        <section className="ticket p-4">
          <h2 className="font-display text-3xl uppercase">Checks and photos</h2>
          <div className="mt-3 grid gap-3">
            <Meter label="Checks pass" value={checks.pass} max={maxChecks} />
            <Meter label="Checks fail" value={checks.fail} max={maxChecks} />
            <Meter label="Checks n/a" value={checks.na} max={maxChecks} />
            <Meter label="Photos at or over 800" value={clear} max={Math.max(photos.length, 1)} />
            <Meter label="Photos under 800" value={short} max={Math.max(photos.length, 1)} />
          </div>
        </section>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-3xl uppercase">Recent lots</h2>
          <div className="mt-3 grid gap-2">
            {recentLots.map((lot) => (
              <Link key={lot.id} href={`/admin/lots/${lot.id}`} className="flex items-center justify-between border-2 border-line px-3 py-2">
                <span>
                  <span className="font-mono text-xs">{lot.code}</span>
                  <span className="block">{lot.product}</span>
                </span>
                <Stamp status={lot.status} />
              </Link>
            ))}
          </div>
        </section>
        <section>
          <h2 className="font-display text-3xl uppercase">Recent audit</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {recentAudit.map((row) => (
              <li key={row.id} className="border-l-4 border-yellow px-3 py-1">
                <span className="font-mono text-[11px]">{formatWhen(row.createdAt)}</span>
                <span className="mt-1 block">
                  {row.actor?.name ?? "System"} · {row.action}
                </span>
                <span className="block text-muted">{row.detail}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
