import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { CheckEditor } from "@/components/editors";
import { LotTabs } from "@/components/records";
import { canWriteLot } from "@/lib/access";
import type { PageQuery } from "@/lib/types";
import { readableLot } from "@/server/read";

export const metadata: Metadata = { title: "Checklist" };

export default async function ChecksPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const { id } = await params;
  const { user, lot } = await readableLot(id);
  const writable = canWriteLot(user, lot.inspectorId);
  return (
    <div>
      <LotTabs id={lot.id} current="checks" />
      <h1 className="font-display text-5xl uppercase">{lot.code} checks</h1>
      <p className="mt-2 max-w-2xl text-sm">
        A required fail holds the lot. N/A does not. An optional fail stays on this list and stays out of the decision reasons.
      </p>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      {writable ? (
        <CheckEditor lotId={lot.id} returnTo={`/lots/${lot.id}/checks`} checks={lot.checks} />
      ) : (
        <p className="text-sm">You can read this checklist. Editing belongs to the inspector or a supervisor.</p>
      )}
    </div>
  );
}
