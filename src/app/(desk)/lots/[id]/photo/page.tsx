import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { PhotoEditor } from "@/components/editors";
import { LotTabs, PhotoTable } from "@/components/records";
import { canWriteLot } from "@/lib/access";
import type { PageQuery } from "@/lib/types";
import { readableLot } from "@/server/read";

export const metadata: Metadata = { title: "Photo record" };

export default async function PhotoPage({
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
      <LotTabs id={lot.id} current="photo" />
      <h1 className="font-display text-5xl uppercase">{lot.code} photo record</h1>
      <p className="mt-2 max-w-2xl text-sm">
        Enter the filename and the pixel size from the file properties. The lane does not open the image. A short side under 800 pixels fails the lot.
      </p>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      {writable ? (
        <PhotoEditor lotId={lot.id} returnTo={`/lots/${lot.id}/photo`} photos={lot.photos} />
      ) : (
        <PhotoTable photos={lot.photos} />
      )}
    </div>
  );
}
