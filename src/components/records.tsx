import Link from "next/link";
import { PrintButton } from "@/components/print-button";
import { Empty, ReasonList, Stamp } from "@/components/ui";
import { RESULT_LABEL } from "@/lib/constants";
import { photoClears, shortSide, type LotDecision } from "@/lib/decide";
import { formatWhen, reasonLines, resultLabel } from "@/lib/format";

export type LotFile = {
  id: string;
  code: string;
  product: string;
  sku: string;
  station: string;
  quantity: number;
  notes: string;
  status: string;
  updatedAt: Date;
  inspector: { id: string; name: string; email: string };
  checks: { id: string; name: string; result: string; required: boolean; sortOrder: number }[];
  photos: { id: string; filename: string; width: number; height: number; note: string }[];
  result: { status: string; reasons: string; decidedAt: Date } | null;
};

export function LotTabs({ id, current }: { id: string; current: "file" | "checks" | "photo" | "decision" }) {
  const tabs = [
    { key: "file", href: `/lots/${id}`, label: "Ticket" },
    { key: "checks", href: `/lots/${id}/checks`, label: "Checks" },
    { key: "photo", href: `/lots/${id}/photo`, label: "Photo" },
    { key: "decision", href: `/lots/${id}/decision`, label: "Decision" },
  ] as const;
  return (
    <div className="no-print mb-4 flex flex-wrap gap-1">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          className={
            tab.key === current
              ? "bg-black px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white"
              : "border-2 border-line px-3 py-1 text-xs font-semibold uppercase tracking-wide"
          }
          aria-current={tab.key === current ? "page" : undefined}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}

export function TicketCard({ lot }: { lot: LotFile }) {
  return (
    <article className="ticket relative overflow-hidden p-5">
      <div className="hazard absolute inset-y-0 left-0 w-3" aria-hidden="true" />
      <div className="pl-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em]">Lot ticket</p>
            <h2 className="font-display text-5xl uppercase leading-none">{lot.code}</h2>
            <p className="mt-2 text-lg">{lot.product}</p>
          </div>
          <Stamp status={lot.status} />
        </div>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">SKU</dt>
            <dd className="font-mono">{lot.sku}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Quantity</dt>
            <dd>{lot.quantity}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Station</dt>
            <dd>{lot.station}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Inspector</dt>
            <dd>
              {lot.inspector.name}
              <span className="block text-muted">{lot.inspector.email}</span>
            </dd>
          </div>
        </dl>
        {lot.notes ? <p className="mt-4 border-t-2 border-dashed border-line pt-3 text-sm">{lot.notes}</p> : null}
        <div className="mt-4">
          <PrintButton />
        </div>
      </div>
    </article>
  );
}

export function CheckTable({ checks }: { checks: LotFile["checks"] }) {
  if (checks.length === 0) return <Empty>No checks on this lot yet.</Empty>;
  return (
    <div className="overflow-x-auto border-2 border-line">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-black text-white">
          <tr>
            <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider">Check</th>
            <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider">Result</th>
            <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider">Required</th>
          </tr>
        </thead>
        <tbody>
          {checks.map((check) => (
            <tr key={check.id} className="border-t-2 border-line">
              <td className="px-3 py-2">{check.name}</td>
              <td className="px-3 py-2">
                <span className={check.result === "fail" ? "bg-yellow px-1 text-black" : ""}>{resultLabel(check.result)}</span>
              </td>
              <td className="px-3 py-2">{check.required ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PhotoTable({ photos }: { photos: LotFile["photos"] }) {
  if (photos.length === 0) return <Empty>No photo record yet. The decision fails a lot that has none.</Empty>;
  return (
    <div className="overflow-x-auto border-2 border-line">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-black text-white">
          <tr>
            <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider">File</th>
            <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider">Pixels</th>
            <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider">Short side</th>
            <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider">Note</th>
          </tr>
        </thead>
        <tbody>
          {photos.map((photo) => {
            const side = shortSide(photo.width, photo.height);
            const ok = photoClears(photo.width, photo.height);
            return (
              <tr key={photo.id} className="border-t-2 border-line">
                <td className="px-3 py-2 font-mono">{photo.filename}</td>
                <td className="px-3 py-2 font-mono">
                  {photo.width}×{photo.height}
                </td>
                <td className="px-3 py-2">
                  <span className={ok ? "" : "bg-yellow px-1 text-black"}>
                    {side}px {ok ? "meets 800" : "under 800"}
                  </span>
                </td>
                <td className="px-3 py-2">{photo.note || "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function DecisionPreview({
  preview,
  saved,
  stale,
  enabled,
}: {
  preview: LotDecision;
  saved: LotFile["result"];
  stale: boolean;
  enabled: boolean;
}) {
  return (
    <div className="grid gap-4">
      {!enabled ? (
        <p className="border-2 border-black bg-yellow px-3 py-2 text-sm text-black">
          inspectEnabled is off. A LOT_DECIDE job will finish and leave this lot unchanged.
        </p>
      ) : null}
      {stale ? (
        <p className="border-2 border-line px-3 py-2 text-sm">
          The checklist or photo record changed after the saved result. Queue the decision again to rewrite it.
        </p>
      ) : null}
      <section className="ticket p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-3xl uppercase">Preview</h3>
          <Stamp status={preview.status} />
        </div>
        <p className="mt-2 text-sm text-muted">
          This is what the rule would write. The saved result changes only when a LOT_DECIDE job runs.
        </p>
        <div className="mt-3">
          <ReasonList reasons={preview.reasons} />
        </div>
      </section>
      <section>
        <h3 className="font-display text-3xl uppercase">Saved result</h3>
        {saved ? (
          <div className="mt-3">
            <p className="mb-2 text-sm">
              {resultLabel(saved.status)} · {formatWhen(saved.decidedAt)}
            </p>
            <ReasonList reasons={reasonLines(saved.reasons)} />
          </div>
        ) : (
          <div className="mt-3">
            <Empty>No saved result yet. Queue LOT_DECIDE, then process the job.</Empty>
          </div>
        )}
      </section>
    </div>
  );
}

export function StatusWord({ status }: { status: string }) {
  return <span className="font-mono text-xs uppercase">{RESULT_LABEL[status] ?? status}</span>;
}
