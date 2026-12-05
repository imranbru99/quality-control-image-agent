import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Stamp } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requireStaff } from "@/server/session";

export const metadata: Metadata = { title: "Results" };

export default async function AdminResultsPage() {
  await requireStaff();
  const results = await prisma.inspectionResult.findMany({
    include: { lot: { select: { id: true, code: true, product: true } } },
    orderBy: { decidedAt: "desc" },
    take: 100,
  });
  return (
    <div>
      <h1 className="font-display text-5xl uppercase">Results</h1>
      <div className="mt-4 overflow-x-auto border-2 border-line">
        {results.length === 0 ? (
          <Empty>No inspection results stored.</Empty>
        ) : (
          <table className="w-full text-left text-sm">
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
                    <Link className="underline" href={`/admin/results/${result.id}`}>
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
