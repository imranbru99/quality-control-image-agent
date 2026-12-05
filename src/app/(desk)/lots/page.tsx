import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { Empty, Kicker, Stamp } from "@/components/ui";
import { seesAllLots } from "@/lib/access";
import { can } from "@/lib/permissions";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { listLots } from "@/server/read";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Lots" };

export default async function LotsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  const status = firstQuery(query.status) || "";
  const q = firstQuery(query.q) || "";
  const allowed = status === "open" || status === "pass" || status === "fail" ? status : "";
  const lots = await listLots(user.id, seesAllLots(user), allowed || undefined, q || undefined);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Kicker index="Lots" label={seesAllLots(user) ? "Whole plant" : "Your tickets"} />
          <h1 className="mt-2 font-display text-5xl uppercase">Lot board</h1>
        </div>
        <Link href="/lots/new" className="bg-yellow px-4 py-2 font-semibold text-black">
          Open a lot
        </Link>
      </div>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <form className="mt-2 flex flex-wrap gap-2" action="/lots">
        <input name="q" defaultValue={q} placeholder="Code, product, SKU" className="border-2 border-line bg-paper px-3 py-2 text-sm" />
        <select name="status" defaultValue={allowed} className="border-2 border-line bg-paper px-3 py-2 text-sm">
          <option value="">Any status</option>
          <option value="open">Open</option>
          <option value="pass">Pass</option>
          <option value="fail">Fail</option>
        </select>
        <button className="border-2 border-black bg-black px-3 py-2 text-sm font-semibold text-white" type="submit">
          Filter
        </button>
        {can(user, "export.lots") ? (
          <a href="/api/lots/export" className="border-2 border-line px-3 py-2 text-sm font-semibold">
            Download CSV
          </a>
        ) : null}
      </form>
      <div className="mt-6 overflow-x-auto border-2 border-line">
        {lots.length === 0 ? (
          <Empty>No lots match that filter.</Empty>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-black text-white">
              <tr>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Code</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Product</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Station</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Inspector</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Status</th>
              </tr>
            </thead>
            <tbody>
              {lots.map((lot) => (
                <tr key={lot.id} className="border-t-2 border-line">
                  <td className="px-3 py-2 font-mono">
                    <Link href={`/lots/${lot.id}`} className="underline">
                      {lot.code}
                    </Link>
                  </td>
                  <td className="px-3 py-2">{lot.product}</td>
                  <td className="px-3 py-2">{lot.station}</td>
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
