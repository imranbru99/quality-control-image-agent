import type { Metadata } from "next";
import { Empty } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Audit" };

export default async function AuditPage() {
  await requirePermission("audit.read");
  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { actor: { select: { name: true, email: true } } },
  });
  return (
    <div>
      <h1 className="font-display text-5xl uppercase">Audit log</h1>
      <p className="mt-2 text-sm">Sign-ins, lot edits, decisions, role changes, and exports.</p>
      <div className="mt-4 overflow-x-auto border-2 border-line">
        {rows.length === 0 ? (
          <Empty>The log is empty.</Empty>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-black text-white">
              <tr>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">When</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Who</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Action</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Detail</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t-2 border-line align-top">
                  <td className="px-3 py-2 whitespace-nowrap">{formatWhen(row.createdAt)}</td>
                  <td className="px-3 py-2">{row.actor?.name ?? "System"}</td>
                  <td className="px-3 py-2 font-mono text-xs">{row.action}</td>
                  <td className="px-3 py-2">{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
