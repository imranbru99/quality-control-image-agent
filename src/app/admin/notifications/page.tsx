import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Empty } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { markNoticeReadAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Notices" };

export default async function AdminNoticesPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("notifications.read");
  const rows = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { name: true, email: true } }, lot: { select: { code: true } } },
  });
  return (
    <div>
      <h1 className="font-display text-5xl uppercase">Notices</h1>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <form action={markNoticeReadAction} className="mb-4">
        <input type="hidden" name="all" value="yes" />
        <SubmitButton label="Mark all read" variant="ghost" />
      </form>
      <div className="grid gap-3">
        {rows.length === 0 ? <Empty>No notices have been sent.</Empty> : null}
        {rows.map((row) => (
          <article key={row.id} className={row.read ? "border-2 border-line p-4" : "border-2 border-black bg-yellow p-4 text-black"}>
            <p className="font-mono text-[11px] uppercase">
              {formatWhen(row.createdAt)} · {row.user.name}
            </p>
            <h2 className="font-display text-2xl uppercase">{row.title}</h2>
            <p className="mt-2 text-sm">{row.body}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {row.lot ? (
                <Link href={`/admin/lots/${row.lotId}`} className="text-sm underline">
                  {row.lot.code}
                </Link>
              ) : null}
              {row.read ? null : (
                <form action={markNoticeReadAction}>
                  <input type="hidden" name="id" value={row.id} />
                  <SubmitButton label="Mark read" variant="black" />
                </form>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
