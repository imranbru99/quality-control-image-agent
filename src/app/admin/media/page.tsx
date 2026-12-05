import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Field, inputClass } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { deleteMediaAction, saveMediaAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("content.write");
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="font-display text-5xl uppercase">Media register</h1>
        <p className="mt-2 text-sm">Paths under /media. These are marks for the public site, not inspection photos.</p>
        <div className="mt-4">
          <QueryFlash searchParams={searchParams} />
        </div>
      </div>
      {assets.map((asset) => (
        <form key={asset.id} action={saveMediaAction} className="ticket grid gap-3 p-4">
          <input type="hidden" name="id" value={asset.id} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name">
              <input className={inputClass} name="name" required defaultValue={asset.name} />
            </Field>
            <Field label="Path">
              <input className={inputClass} name="path" required defaultValue={asset.path} />
            </Field>
            <Field label="MIME">
              <input className={inputClass} name="mime" required defaultValue={asset.mime} />
            </Field>
            <Field label="Note">
              <input className={inputClass} name="note" defaultValue={asset.note} />
            </Field>
          </div>
          <SubmitButton label="Save media row" />
        </form>
      ))}
      {assets.map((asset) => (
        <form key={`del-${asset.id}`} action={deleteMediaAction}>
          <input type="hidden" name="id" value={asset.id} />
          <SubmitButton label={`Remove ${asset.name}`} variant="ghost" />
        </form>
      ))}
      <form action={saveMediaAction} className="ticket grid gap-3 p-4">
        <h2 className="font-display text-3xl uppercase">Add a file path</h2>
        <Field label="Name">
          <input className={inputClass} name="name" required />
        </Field>
        <Field label="Path" hint="/media/file-name.svg">
          <input className={inputClass} name="path" required />
        </Field>
        <Field label="MIME">
          <input className={inputClass} name="mime" required defaultValue="image/svg+xml" />
        </Field>
        <Field label="Note">
          <input className={inputClass} name="note" />
        </Field>
        <SubmitButton label="Add media" />
      </form>
    </div>
  );
}
