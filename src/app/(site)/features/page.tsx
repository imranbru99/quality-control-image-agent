import type { Metadata } from "next";
import { Display, Kicker } from "@/components/ui";

export const metadata: Metadata = { title: "Features" };

const features = [
  ["Lot tickets", "Each lot has a code, product, SKU, station, quantity, inspector, and notes. Open lots stay open until a decision job writes pass or fail."],
  ["Checklist", "Label present, seal intact, and count matches start on every new lot. Add more checks. Mark each one pass, fail, or n/a, and say whether it is required."],
  ["Photo record", "Filename, width, height, and a note. The short side is the smaller of width and height. Under 800 pixels fails the lot."],
  ["LOT_DECIDE", "A job reads the current checklist and photo records and writes an inspection result with the reasons. Re-run it after a correction."],
  ["inspectEnabled", "The plant flag. When it is off, the job completes and leaves the lot status and the saved result untouched."],
  ["Roles", "Admin, supervisor, and inspector. Supervisors work the board but cannot change the permission matrix or delete accounts."],
  ["Notices", "A failed lot notifies the inspector and the active supervisors who still want fail mail. Pass lots stay quiet."],
  ["CSV", "Supervisors download the register: code, status, inspector, short sides, and reasons."],
  ["Journal and plans", "Public pages for the method, the photo standard, pricing, and floor notes. Contact messages land on the board."],
];

export default function FeaturesPage() {
  return (
    <article>
      <Kicker index="02" label="Features" />
      <Display>What the desk actually keeps</Display>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {features.map(([title, copy]) => (
          <section key={title} className="border-2 border-line p-4">
            <h2 className="font-display text-3xl uppercase">{title}</h2>
            <p className="mt-2 text-sm">{copy}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
