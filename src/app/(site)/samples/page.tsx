import type { Metadata } from "next";
import Link from "next/link";
import { Display, Empty, Kicker, Stamp } from "@/components/ui";
import { prisma } from "@/lib/db";
import { shortSide } from "@/lib/decide";
import { reasonLines } from "@/lib/format";

export const metadata: Metadata = { title: "Sample lots" };

export default async function SamplesPage() {
  const lots = await prisma.lot.findMany({
    where: { status: { in: ["pass", "fail"] } },
    include: { checks: true, photos: true, result: true },
    orderBy: { code: "asc" },
  });

  return (
    <article>
      <Kicker index="06" label="Sample board" />
      <Display>Lots already decided</Display>
      <p className="mt-4 max-w-2xl text-sm">
        These are the live records in this plant. The reasons are the ones the decision job stored. Sign in to open the full ticket, including the inspector and the checklist marks.
      </p>
      <div className="mt-8 grid gap-4">
        {lots.length === 0 ? <Empty>No decided lots yet.</Empty> : null}
        {lots.map((lot) => (
          <section key={lot.id} className="ticket p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs">{lot.code}</p>
                <h2 className="font-display text-4xl uppercase leading-none">{lot.product}</h2>
                <p className="mt-2 text-sm">
                  {lot.station} · {lot.photos.length} photo record{lot.photos.length === 1 ? "" : "s"}
                </p>
              </div>
              <Stamp status={lot.status} />
            </div>
            <ul className="mt-4 grid gap-2 text-sm">
              {lot.photos.map((photo) => (
                <li key={photo.id} className="font-mono text-xs">
                  {photo.filename} {photo.width}×{photo.height} · {shortSide(photo.width, photo.height)}px short side
                </li>
              ))}
            </ul>
            {lot.result ? (
              <ul className="mt-4 grid gap-2">
                {reasonLines(lot.result.reasons).map((reason) => (
                  <li key={reason} className="border-l-4 border-yellow px-3 text-sm">
                    {reason}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>
      <p className="mt-6 text-sm">
        <Link href="/login" className="underline">
          Sign in to the lane
        </Link>
      </p>
    </article>
  );
}
