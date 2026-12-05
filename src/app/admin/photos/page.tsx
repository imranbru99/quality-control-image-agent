import type { Metadata } from "next";
import Link from "next/link";
import { Empty } from "@/components/ui";
import { prisma } from "@/lib/db";
import { photoClears, shortSide } from "@/lib/decide";
import { requireStaff } from "@/server/session";

export const metadata: Metadata = { title: "Photos" };

export default async function AdminPhotosPage() {
  await requireStaff();
  const photos = await prisma.photoMeta.findMany({
    include: { lot: { select: { id: true, code: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <div>
      <h1 className="font-display text-5xl uppercase">Photo records</h1>
      <p className="mt-2 text-sm">Metadata only. The short side is min(width, height). Under 800 pixels is a fail when the job runs.</p>
      <div className="mt-4 overflow-x-auto border-2 border-line">
        {photos.length === 0 ? (
          <Empty>No photo records.</Empty>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-black text-white">
              <tr>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Lot</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">File</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Pixels</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Short side</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Note</th>
              </tr>
            </thead>
            <tbody>
              {photos.map((photo) => {
                const side = shortSide(photo.width, photo.height);
                const ok = photoClears(photo.width, photo.height);
                return (
                  <tr key={photo.id} className="border-t-2 border-line">
                    <td className="px-3 py-2 font-mono">
                      <Link className="underline" href={`/admin/lots/${photo.lot.id}`}>
                        {photo.lot.code}
                      </Link>
                    </td>
                    <td className="px-3 py-2 font-mono">{photo.filename}</td>
                    <td className="px-3 py-2 font-mono">
                      {photo.width}×{photo.height}
                    </td>
                    <td className="px-3 py-2">
                      <span className={ok ? "" : "bg-yellow px-1 text-black"}>
                        {side}px {ok ? "clears" : "under"}
                      </span>
                    </td>
                    <td className="px-3 py-2">{photo.note || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
