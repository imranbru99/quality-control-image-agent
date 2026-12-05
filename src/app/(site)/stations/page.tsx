import type { Metadata } from "next";
import { Display, Kicker } from "@/components/ui";

export const metadata: Metadata = { title: "Stations" };

const stations = [
  {
    name: "Label present",
    pass: "The unit or carton shows the label the work order names, and the inspector can read the product and lot mark.",
    fail: "The label is missing, covered, or belongs to a different SKU.",
    na: "The station is a bulk bin with the identity on the pallet tag, and the work order says the unit label is not used.",
  },
  {
    name: "Seal intact",
    pass: "The closure, tape, or induction seal is unbroken on the units the inspector sampled.",
    fail: "A seal is split, a flap is open, or a tamper ring is already detached.",
    na: "The product is shipped unsealed by design, such as an open hardware kit.",
  },
  {
    name: "Count matches",
    pass: "The counted pieces equal the quantity on the lot ticket.",
    fail: "The count is short, over, or the inspector could not finish the count.",
    na: "The lot is accepted by weight ticket from the scale house and a piece count is not part of this station.",
  },
];

export default function StationsPage() {
  return (
    <article>
      <Kicker index="04" label="Stations" />
      <Display>Three checks on every new lot</Display>
      <p className="mt-4 max-w-2xl">
        New lots open with these three checks, each required and set to n/a until someone marks them. N/A is a real answer. Leaving a required check on fail is what holds the lot. Add a station-specific check when the plant needs one.
      </p>
      <div className="mt-8 grid gap-4">
        {stations.map((station, index) => (
          <section key={station.name} className="ticket p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em]">Station {index + 1}</p>
            <h2 className="font-display text-4xl uppercase">{station.name}</h2>
            <dl className="mt-4 grid gap-3 text-sm md:grid-cols-3">
              <div>
                <dt className="font-mono text-[11px] uppercase">Pass</dt>
                <dd className="mt-1">{station.pass}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase">Fail</dt>
                <dd className="mt-1">{station.fail}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase">N/A</dt>
                <dd className="mt-1">{station.na}</dd>
              </div>
            </dl>
          </section>
        ))}
      </div>
    </article>
  );
}
