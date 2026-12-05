import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Field, inputClass } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { deleteTestimonialAction, saveTestimonialAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("content.write");
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="font-display text-5xl uppercase">Quotes</h1>
        <div className="mt-4">
          <QueryFlash searchParams={searchParams} />
        </div>
      </div>
      {quotes.map((quote) => (
        <div key={quote.id} className="grid gap-2">
          <form action={saveTestimonialAction} className="ticket grid gap-3 p-4">
            <input type="hidden" name="id" value={quote.id} />
            <input type="hidden" name="published" value="false" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name">
                <input className={inputClass} name="name" required defaultValue={quote.name} />
              </Field>
              <Field label="Role">
                <input className={inputClass} name="role" required defaultValue={quote.role} />
              </Field>
            </div>
            <Field label="Quote">
              <textarea className={inputClass} name="quote" required rows={3} defaultValue={quote.quote} />
            </Field>
            <Field label="Sort">
              <input className={inputClass} name="sortOrder" type="number" min={0} defaultValue={quote.sortOrder} />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="published" value="true" defaultChecked={quote.published} />
              Published
            </label>
            <SubmitButton label="Save quote" />
          </form>
          <form action={deleteTestimonialAction}>
            <input type="hidden" name="id" value={quote.id} />
            <SubmitButton label={`Remove ${quote.name}`} variant="ghost" />
          </form>
        </div>
      ))}
      <form action={saveTestimonialAction} className="ticket grid gap-3 p-4">
        <h2 className="font-display text-3xl uppercase">Add a quote</h2>
        <input type="hidden" name="published" value="false" />
        <Field label="Name">
          <input className={inputClass} name="name" required />
        </Field>
        <Field label="Role">
          <input className={inputClass} name="role" required />
        </Field>
        <Field label="Quote">
          <textarea className={inputClass} name="quote" required rows={3} />
        </Field>
        <Field label="Sort">
          <input className={inputClass} name="sortOrder" type="number" min={0} defaultValue={quotes.length} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" value="true" defaultChecked />
          Published
        </label>
        <SubmitButton label="Add quote" />
      </form>
    </div>
  );
}
