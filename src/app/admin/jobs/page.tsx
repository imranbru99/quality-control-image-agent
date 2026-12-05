import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Empty, Field, inputClass } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { enqueueFromAdminAction, processJobsAction } from "@/server/admin-actions";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Jobs" };

export default async function JobsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("jobs.read");
  const jobs = await prisma.job.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { lot: { select: { code: true } }, createdBy: { select: { name: true } } },
  });
  return (
    <div>
      <h1 className="font-display text-5xl uppercase">LOT_DECIDE queue</h1>
      <p className="mt-2 max-w-2xl text-sm">
        Each job carries a lot id. Processing runs the decision. If inspectEnabled is off, the job completes and the lot stays as it was.
      </p>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      {can(actor, "jobs.process") ? (
        <div className="mb-6 flex flex-wrap gap-6">
          <form action={processJobsAction}>
            <SubmitButton label="Process due jobs" pendingLabel="Running…" />
          </form>
          <form action={enqueueFromAdminAction} className="flex flex-wrap items-end gap-2">
            <Field label="Queue by lot code">
              <input className={inputClass} name="code" required placeholder="IL-4401" />
            </Field>
            <SubmitButton label="Enqueue" variant="black" />
          </form>
        </div>
      ) : null}
      <div className="overflow-x-auto border-2 border-line">
        {jobs.length === 0 ? (
          <Empty>No jobs yet.</Empty>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-black text-white">
              <tr>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">When</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Type</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Lot</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Status</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Result</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id} className="border-t-2 border-line align-top">
                  <td className="px-3 py-2 whitespace-nowrap">{formatWhen(job.createdAt)}</td>
                  <td className="px-3 py-2 font-mono text-xs">{job.type}</td>
                  <td className="px-3 py-2 font-mono">{job.lot?.code ?? "—"}</td>
                  <td className="px-3 py-2">
                    {job.status}
                    {job.lastError ? <span className="mt-1 block text-xs">{job.lastError}</span> : null}
                  </td>
                  <td className="px-3 py-2">{job.result || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
