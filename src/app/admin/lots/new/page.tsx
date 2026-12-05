import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { LotForm } from "@/components/editors";
import { activeInspectors } from "@/lib/access";
import type { PageQuery } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Open a lot" };

export default async function AdminNewLotPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("lots.write.all");
  const inspectors = await activeInspectors();
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-5xl uppercase">Open a lot</h1>
      <p className="mt-2 text-sm">Assign any active inspector. The three standard checks are added as required n/a marks.</p>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <LotForm returnTo="/admin/lots/new" inspectors={inspectors} canAssign />
    </div>
  );
}
