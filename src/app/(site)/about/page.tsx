import type { Metadata } from "next";
import { Display, Kicker } from "@/components/ui";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const brand = await publicBrand();
  return (
    <article className="max-w-3xl">
      <Kicker index="01" label="About" />
      <Display>A desk for the person holding the clipboard</Display>
      <div className="prose-lane mt-6">
        <p>
          {brand.companyName} is built for receiving inspectors and pack-out leads at {brand.plantName}. The work is the same every shift: identify the lot, mark the checks the plant already uses, and write down the photo that proves the lot was looked at.
        </p>
        <p>
          The photo proof is metadata. The inspector copies the filename, width, and height from the file properties and adds a short note. {brand.companyName} stores those four fields. It does not store the image bytes and it does not claim to detect a label, a seal, or a count by looking at pixels.
        </p>
        <h2>Who signs in</h2>
        <p>
          Inspectors file their own lots. Supervisors see every lot, run the job queue, and keep the journal. They cannot edit roles or delete users. Admins can. Every sign-in, save, and decision is written to the audit log.
        </p>
        <h2>Maintainer</h2>
        <p>
          Imran Ahmed keeps this desk. Write to me@imrandev.bd or see the project notes at https://github.com/imranbru99.
        </p>
      </div>
    </article>
  );
}
