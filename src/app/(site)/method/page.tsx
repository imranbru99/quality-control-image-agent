import type { Metadata } from "next";
import { Display, Kicker } from "@/components/ui";
import { SHORT_SIDE_MIN } from "@/lib/decide";

export const metadata: Metadata = { title: "Method" };

export default function MethodPage() {
  return (
    <article className="max-w-3xl">
      <Kicker index="03" label="Method" />
      <Display>How a lot passes or fails</Display>
      <div className="prose-lane mt-6">
        <p>
          The decision is a checklist of written facts. It runs inside the LOT_DECIDE job. A preview on the ticket shows the same rule before the job is processed, so the inspector can see the hold before it is saved.
        </p>
        <h2>Fail conditions</h2>
        <ul>
          <li>The lot has no checklist items.</li>
          <li>Any required check is marked fail.</li>
          <li>A required check has a result other than pass, fail, or n/a.</li>
          <li>There is no photo record.</li>
          <li>Any photo has a short side under {SHORT_SIDE_MIN} pixels, or the width or height is not a positive whole number.</li>
        </ul>
        <h2>What does not fail the lot</h2>
        <ul>
          <li>A required check marked n/a. Use that when the check does not apply, such as a seal on an open crate that has no seal.</li>
          <li>An optional check marked fail. It stays on the ticket and is left out of the reasons.</li>
          <li>A photo whose shorter side is exactly {SHORT_SIDE_MIN} pixels.</li>
        </ul>
        <h2>The flag</h2>
        <p>
          inspectEnabled lives in plant settings. While it is off, LOT_DECIDE still runs, writes an audit line, and returns without changing the lot status or the saved inspection result. Turn it back on and the next job uses the records as they stand.
        </p>
        <h2>After a fail</h2>
        <p>
          Correct the check or replace the photo record with a larger file&apos;s dimensions, then queue the job again. The previous result stays visible, marked stale, until the new job overwrites it. Nothing in this desk releases a lot by itself.
        </p>
      </div>
    </article>
  );
}
