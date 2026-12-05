import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { Empty, Stamp } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { can } from "@/lib/permissions";
import { requireStaff } from "@/server/session";

export const metadata: Metadata = { title: "All lots" };

export default async function AdminLotsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requireStaff();
  const query = await searchParams;
  const status = firstQuery(query.status) || "";
  const q = firstQuery(query.q) || "";
  const allowed = status === "open" || status === "pass" || status === "fail" ? status : "";
  const lots = await prisma.lot.findMany({
    where: {
      ...(allowed ? { status: allowed } : {}),
      ...(q
        ? { OR: [{ code: { contains: q } }, { product: { contains: q } }, { sku: { contains: q } }] }
        : {}),
    },
    include: { inspector: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-5xl uppercase">Lots</h1>
        <Link href="/admin/lots/new" className="bg-yellow px-4 py-2 font-semibold text-black">
          Open a lot
        </Link>
      </div>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <form className="flex flex-wrap gap-2" action="/admin/lots">
        <input name="q" defaultValue={q} placeholder="Code, product, SKU" className="border-2 border-line bg-paper px-3 py-2 text-sm" />
        <select name="status" defaultValue={allowed} className="border-2 border-line bg-paper px-3 py-2 text-sm">
          <option value="">Any status</option>
          <option value="open">Open</option>
          <option value="pass">Pass</option>
          <option value="fail">Fail</option>
        </select>
        <button type="submit" className="bg-black px-3 py-2 text-sm font-semibold text-white">
          Filter
        </button>
        {can(actor, "export.lots") ? (
          <a className="border-2 border-line px-3 py-2 text-sm font-semibold" href="/api/lots/export">
            Download CSV
          </a>
        ) : null}
      </form>
      <div className="mt-4 overflow-x-auto border-2 border-line">
        {lots.length === 0 ? (
          <Empty>No lots match.</Empty>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-black text-white">
              <tr>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Code</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Product</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Inspector</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Status</th>
              </tr>
            </thead>
            <tbody>
              {lots.map((lot) => (
                <tr key={lot.id} className="border-t-2 border-line">
                  <td className="px-3 py-2 font-mono">
                    <Link className="underline" href={`/admin/lots/${lot.id}`}>
                      {lot.code}
                    </Link>
                  </td>
                  <td className="px-3 py-2">{lot.product}</td>
                  <td className="px-3 py-2">{lot.inspector.name}</td>
                  <td className="px-3 py-2">
                    <Stamp status={lot.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
