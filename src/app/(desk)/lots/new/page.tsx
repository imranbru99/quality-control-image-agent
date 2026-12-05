import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { LotForm } from "@/components/editors";
import { Kicker } from "@/components/ui";
import { activeInspectors, canWriteAllLots } from "@/lib/access";
import type { PageQuery } from "@/lib/types";
import { requireUser } from "@/server/session";
import { can } from "@/lib/permissions";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Open a lot" };

export default async function NewLotPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  if (!can(user, "lots.write.own") && !can(user, "lots.write.all")) redirect("/forbidden");
  const inspectors = canWriteAllLots(user) ? await activeInspectors() : [];
  return (
    <div className="max-w-3xl">
      <Kicker index="New" label="Lot ticket" />
      <h1 className="mt-2 font-display text-5xl uppercase">Open a lot</h1>
      <p className="mt-3 text-sm">The lane adds Label present, Seal intact, and Count matches. Mark them on the next screen, then file the photo size.</p>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <LotForm returnTo="/lots/new" inspectors={inspectors} canAssign={canWriteAllLots(user)} />
    </div>
  );
}
