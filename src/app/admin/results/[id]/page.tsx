import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReasonList, Stamp } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen, reasonLines } from "@/lib/format";
import { requireStaff } from "@/server/session";

export const metadata: Metadata = { title: "Result" };

export default async function AdminResultPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;
  const result = await prisma.inspectionResult.findUnique({
    where: { id },
    include: { lot: { include: { inspector: true } } },
  });
  if (!result) notFound();
  return (
    <article className="max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-5xl uppercase">{result.lot.code}</h1>
        <Stamp status={result.status} />
      </div>
      <p className="mt-2 text-sm">
        {result.lot.product} · {result.lot.inspector.name} · {formatWhen(result.decidedAt)}
      </p>
      <div className="mt-4">
        <ReasonList reasons={reasonLines(result.reasons)} />
      </div>
      <p className="mt-4 text-sm">
        <Link className="underline" href={`/admin/lots/${result.lotId}`}>
          Lot file
        </Link>
      </p>
    </article>
  );
}
