import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Kicker, Stamp } from "@/components/ui";
import { seesAllLots } from "@/lib/access";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Results" };

export default async function ResultsPage() {
  const user = await requireUser();
  const results = await prisma.inspectionResult.findMany({
    where: seesAllLots(user) ? {} : { lot: { inspectorId: user.id } },
    include: { lot: { select: { id: true, code: true, product: true } } },
    orderBy: { decidedAt: "desc" },
    take: 100,
  });
  return (
    <div>
      <Kicker index="Results" label="Saved stamps" />
      <h1 className="mt-2 font-display text-5xl uppercase">Inspection results</h1>
      <div className="mt-6 overflow-x-auto border-2 border-line">
        {results.length === 0 ? (
          <Empty>No saved results. Queue LOT_DECIDE on a lot, then process the job.</Empty>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-black text-white">
              <tr>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Lot</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Product</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Status</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Decided</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result) => (
                <tr key={result.id} className="border-t-2 border-line">
                  <td className="px-3 py-2 font-mono">
                    <Link href={`/results/${result.id}`} className="underline">
                      {result.lot.code}
                    </Link>
                  </td>
                  <td className="px-3 py-2">{result.lot.product}</td>
                  <td className="px-3 py-2">
                    <Stamp status={result.status} />
                  </td>
                  <td className="px-3 py-2">{formatWhen(result.decidedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
