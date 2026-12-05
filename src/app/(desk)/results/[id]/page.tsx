import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReasonList, Stamp } from "@/components/ui";
import { canReadLot } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatWhen, reasonLines } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Result" };

export default async function ResultDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const result = await prisma.inspectionResult.findUnique({
    where: { id },
    include: { lot: { include: { inspector: true } } },
  });
  if (!result || !canReadLot(user, result.lot.inspectorId)) notFound();
  return (
    <article className="max-w-3xl">
      <p className="font-mono text-xs uppercase tracking-[0.16em]">Saved result</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-5xl uppercase">{result.lot.code}</h1>
        <Stamp status={result.status} />
      </div>
      <p className="mt-2 text-sm">
        {result.lot.product} · decided {formatWhen(result.decidedAt)} · {result.lot.inspector.name}
      </p>
      <div className="mt-4">
        <ReasonList reasons={reasonLines(result.reasons)} />
      </div>
      <p className="mt-6 text-sm">
        <Link href={`/lots/${result.lotId}`} className="underline">
          Open the ticket
        </Link>
      </p>
    </article>
  );
}
