import type { Metadata } from "next";
import { Display, Kicker } from "@/components/ui";
import { SHORT_SIDE_MIN } from "@/lib/decide";

export const metadata: Metadata = { title: "Photo standard" };

const rows = [
  ["1800 × 1200", "1200", "Pass", "Short side clears the line."],
  ["800 × 800", "800", "Pass", "Exact minimum is enough."],
  ["800 × 2000", "800", "Pass", "The long side does not rescue or hurt the rule."],
  ["799 × 4000", "799", "Fail", "One pixel under the short-side line."],
  ["640 × 900", "640", "Fail", "A cropped phone still."],
];

export default function PhotoStandardPage() {
  return (
    <article>
      <Kicker index="05" label="Photo standard" />
      <Display>800 pixels on the short side</Display>
      <div className="prose-lane mt-6 max-w-3xl">
        <p>
          The inspector does not upload a picture. They type the filename, the width, the height, and a note that says where those numbers were read, usually the file properties on the camera roll. The short side is the smaller of the two numbers. If it is under {SHORT_SIDE_MIN}, the lot fails.
        </p>
        <p>
          This is a record-keeping rule so a tiny crop cannot stand as the photo of record. It is not a sharpness score, and it is not a detector. Two photos on one lot both have to clear the line. One short photo fails the lot even if the other is large.
        </p>
      </div>
      <div className="mt-6 overflow-x-auto border-2 border-line">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-black text-white">
            <tr>
              <th className="px-3 py-2 font-mono text-[11px] uppercase">Entered size</th>
              <th className="px-3 py-2 font-mono text-[11px] uppercase">Short side</th>
              <th className="px-3 py-2 font-mono text-[11px] uppercase">Result</th>
              <th className="px-3 py-2 font-mono text-[11px] uppercase">Why</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]} className="border-t-2 border-line">
                {row.map((cell) => (
                  <td key={cell} className="px-3 py-2">
                    {cell === "Fail" ? <span className="bg-yellow px-1 text-black">{cell}</span> : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
