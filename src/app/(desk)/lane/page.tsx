import type { Metadata } from "next";
import Link from "next/link";
import { Kicker, Meter, Stamp } from "@/components/ui";
import { lotWhere } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { inspectEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Lane" };

export default async function LanePage() {
  const user = await requireUser();
  const where = lotWhere(user);
  const [lots, unread, enabled, pending] = await Promise.all([
    prisma.lot.findMany({ where, orderBy: { updatedAt: "desc" }, take: 6, include: { result: true } }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
    inspectEnabled(),
    prisma.job.count({ where: { status: "pending", type: "LOT_DECIDE", lot: where } }),
  ]);
  const counts = { open: 0, pass: 0, fail: 0 };
  const grouped = await prisma.lot.groupBy({ by: ["status"], where, _count: { _all: true } });
  for (const row of grouped) {
    if (row.status === "open" || row.status === "pass" || row.status === "fail") counts[row.status] = row._count._all;
  }
  const max = Math.max(counts.open, counts.pass, counts.fail, 1);

  return (
    <div>
      <Kicker index="Lane" label={user.title || "Inspector"} />
      <h1 className="mt-2 font-display text-5xl uppercase leading-none">Good shift, {user.name.split(" ")[0]}</h1>
      <p className="mt-3 max-w-2xl text-sm">
        {unread} unread notice{unread === 1 ? "" : "s"}. Decisions are {enabled ? "on" : "off"}. {pending} LOT_DECIDE job
        {pending === 1 ? "" : "s"} waiting on your lots.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Meter label="Open" value={counts.open} max={max} />
        <Meter label="Pass" value={counts.pass} max={max} />
        <Meter label="Fail" value={counts.fail} max={max} />
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/lots/new" className="bg-yellow px-4 py-2 font-semibold text-black">
          Open a lot
        </Link>
        <Link href="/lots" className="border-2 border-line px-4 py-2 font-semibold">
          All lots
        </Link>
      </div>
      <h2 className="mt-10 font-display text-3xl uppercase">Latest tickets</h2>
      <div className="mt-4 grid gap-3">
        {lots.length === 0 ? <p className="text-sm">No lots yet. Open one and the three standard checks appear.</p> : null}
        {lots.map((lot) => (
          <Link key={lot.id} href={`/lots/${lot.id}`} className="ticket flex items-center justify-between gap-4 p-4">
            <span>
              <span className="font-mono text-xs">{lot.code}</span>
              <span className="mt-1 block font-display text-3xl uppercase leading-none">{lot.product}</span>
              <span className="mt-1 block text-xs text-muted">{formatWhen(lot.updatedAt)}</span>
            </span>
            <Stamp status={lot.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}
