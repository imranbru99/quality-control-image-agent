import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { DecideForm } from "@/components/editors";
import { DecisionPreview, LotTabs } from "@/components/records";
import { canDecideLot } from "@/lib/access";
import { decideLot, isRecordStale } from "@/lib/decide";
import type { PageQuery } from "@/lib/types";
import { inspectEnabled } from "@/lib/settings";
import { readableLot } from "@/server/read";

export const metadata: Metadata = { title: "Decision" };

export default async function DecisionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const { id } = await params;
  const { user, lot } = await readableLot(id);
  const preview = decideLot(lot.checks, lot.photos);
  const enabled = await inspectEnabled();
  return (
    <div className="grid gap-4">
      <LotTabs id={lot.id} current="decision" />
      <h1 className="font-display text-5xl uppercase">{lot.code} decision</h1>
      <QueryFlash searchParams={searchParams} />
      <DecisionPreview preview={preview} saved={lot.result} stale={isRecordStale(lot)} enabled={enabled} />
      {canDecideLot(user, lot.inspectorId) ? <DecideForm lotId={lot.id} returnTo={`/lots/${lot.id}/decision`} /> : null}
      <p className="text-sm text-muted">Process the queue from Admin → Jobs, or run npm run jobs on the plant machine.</p>
    </div>
  );
}
