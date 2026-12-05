import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { CheckTable, LotTabs, PhotoTable, TicketCard } from "@/components/records";
import type { PageQuery } from "@/lib/types";
import { readableLot } from "@/server/read";

export const metadata: Metadata = { title: "Lot ticket" };

export default async function LotTicketPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const { id } = await params;
  const { lot } = await readableLot(id);
  return (
    <div className="grid gap-6">
      <QueryFlash searchParams={searchParams} />
      <LotTabs id={lot.id} current="file" />
      <TicketCard lot={lot} />
      <section>
        <h2 className="mb-3 font-display text-3xl uppercase">Checklist</h2>
        <CheckTable checks={lot.checks} />
      </section>
      <section>
        <h2 className="mb-3 font-display text-3xl uppercase">Photo records</h2>
        <PhotoTable photos={lot.photos} />
      </section>
    </div>
  );
}
