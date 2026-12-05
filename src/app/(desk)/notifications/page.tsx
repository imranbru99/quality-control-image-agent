import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Empty, Kicker } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { markOwnNoticeReadAction } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Notices" };

export default async function NoticesPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const rows = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <div>
      <Kicker index="Notices" label="Fail alerts" />
      <h1 className="mt-2 font-display text-5xl uppercase">Your notices</h1>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <form action={markOwnNoticeReadAction} className="mb-4">
        <input type="hidden" name="all" value="yes" />
        <SubmitButton label="Mark all read" variant="ghost" />
      </form>
      <div className="grid gap-3">
        {rows.length === 0 ? <Empty>No notices. A failed lot writes one if fail notices are on.</Empty> : null}
        {rows.map((row) => (
          <article key={row.id} className={row.read ? "border-2 border-line p-4" : "border-2 border-black bg-yellow p-4 text-black"}>
            <p className="font-mono text-[11px] uppercase">{formatWhen(row.createdAt)}</p>
            <h2 className="font-display text-2xl uppercase">{row.title}</h2>
            <p className="mt-2 text-sm">{row.body}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {row.lotId ? (
                <Link href={`/lots/${row.lotId}`} className="text-sm underline">
                  Open lot
                </Link>
              ) : null}
              {row.read ? null : (
                <form action={markOwnNoticeReadAction}>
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
