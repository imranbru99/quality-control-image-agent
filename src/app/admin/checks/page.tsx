import type { Metadata } from "next";
import Link from "next/link";
import { Empty } from "@/components/ui";
import { prisma } from "@/lib/db";
import { resultLabel } from "@/lib/format";
import { requireStaff } from "@/server/session";

export const metadata: Metadata = { title: "Checks" };

export default async function AdminChecksPage() {
  await requireStaff();
  const checks = await prisma.checkItem.findMany({
    include: { lot: { select: { id: true, code: true, product: true } } },
    orderBy: [{ lot: { code: "asc" } }, { sortOrder: "asc" }],
    take: 200,
  });
  return (
    <div>
      <h1 className="font-display text-5xl uppercase">Checks</h1>
      <p className="mt-2 text-sm">Every checklist row on the plant. Required fails are the ones the decision reads.</p>
      <div className="mt-4 overflow-x-auto border-2 border-line">
        {checks.length === 0 ? (
          <Empty>No checks filed.</Empty>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-black text-white">
              <tr>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Lot</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Check</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Result</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Required</th>
              </tr>
            </thead>
            <tbody>
              {checks.map((check) => (
                <tr key={check.id} className="border-t-2 border-line">
                  <td className="px-3 py-2 font-mono">
                    <Link className="underline" href={`/admin/lots/${check.lot.id}`}>
                      {check.lot.code}
                    </Link>
                  </td>
                  <td className="px-3 py-2">{check.name}</td>
                  <td className="px-3 py-2">{resultLabel(check.result)}</td>
                  <td className="px-3 py-2">{check.required ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
