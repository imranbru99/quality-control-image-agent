import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Display, Field, Kicker, inputClass } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { contactAction } from "@/server/auth-actions";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const brand = await publicBrand();
  return (
    <article className="grid gap-8 lg:grid-cols-[1fr_1fr]">
      <div>
        <Kicker index="13" label="Contact" />
        <Display>Write the desk</Display>
        <p className="mt-4 text-sm">
          {brand.companyName} reads messages from this form on the admin board. For the maintainer directly, use {brand.supportEmail}. Imran Ahmed also lists the work at https://github.com/imranbru99.
        </p>
      </div>
      <div>
        <QueryFlash searchParams={searchParams} />
        <form action={contactAction} className="ticket grid gap-4 p-4">
          <Field label="Name">
            <input className={inputClass} name="name" required autoComplete="name" />
          </Field>
          <Field label="Email">
            <input className={inputClass} name="email" type="email" required autoComplete="email" />
          </Field>
          <Field label="Subject">
            <input className={inputClass} name="subject" required />
          </Field>
          <Field label="Message">
            <textarea className={inputClass} name="message" required rows={5} />
          </Field>
          <SubmitButton label="Send message" pendingLabel="Sending…" />
        </form>
      </div>
    </article>
  );
}
