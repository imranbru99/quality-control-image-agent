import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { CheckEditor, DecideForm, DeleteLotForm, LotForm, PhotoEditor } from "@/components/editors";
import { DecisionPreview, PhotoTable, TicketCard } from "@/components/records";
import { activeInspectors, canWriteAllLots } from "@/lib/access";
import { decideLot, isRecordStale } from "@/lib/decide";
import type { PageQuery } from "@/lib/types";
import { inspectEnabled } from "@/lib/settings";
import { readableLot } from "@/server/read";
import { requireStaff } from "@/server/session";

export const metadata: Metadata = { title: "Lot file" };

export default async function AdminLotPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const actor = await requireStaff();
  const { id } = await params;
  const { lot } = await readableLot(id);
  const inspectors = canWriteAllLots(actor) ? await activeInspectors() : [];
  const preview = decideLot(lot.checks, lot.photos);
  const enabled = await inspectEnabled();
  const back = `/admin/lots/${lot.id}`;
  return (
    <div className="grid gap-8">
      <QueryFlash searchParams={searchParams} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-5xl uppercase">{lot.code}</h1>
        <Link href={`/lots/${lot.id}`} className="border-2 border-line px-3 py-2 text-sm font-semibold">
          Open on the lane
        </Link>
      </div>
      <TicketCard lot={lot} />
      <LotForm
        returnTo={back}
        canAssign={canWriteAllLots(actor)}
        inspectors={inspectors}
        lot={{
          id: lot.id,
          code: lot.code,
          product: lot.product,
          sku: lot.sku,
          station: lot.station,
          quantity: lot.quantity,
          notes: lot.notes,
          inspectorId: lot.inspectorId,
        }}
      />
      <section>
        <h2 className="mb-3 font-display text-3xl uppercase">Checklist</h2>
        <CheckEditor lotId={lot.id} returnTo={back} checks={lot.checks} />
      </section>
      <section>
        <h2 className="mb-3 font-display text-3xl uppercase">Photo records</h2>
        <PhotoTable photos={lot.photos} />
        <div className="mt-4">
          <PhotoEditor lotId={lot.id} returnTo={back} photos={lot.photos} />
        </div>
      </section>
      <DecisionPreview preview={preview} saved={lot.result} stale={isRecordStale(lot)} enabled={enabled} />
      <div className="flex flex-wrap gap-3">
        <DecideForm lotId={lot.id} returnTo={back} />
        <DeleteLotForm lotId={lot.id} returnTo="/admin/lots" code={lot.code} />
      </div>
    </div>
  );
}
