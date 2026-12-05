import type { Metadata } from "next";
import { Display, Kicker } from "@/components/ui";

export const metadata: Metadata = { title: "Questions" };

const faqs = [
  ["Does the desk look at the photo?", "No. It stores the filename, width, height, and note the inspector types. The image file stays on the camera or the shared drive."],
  ["What is the short side?", "The smaller of width and height. A 799 by 4000 photo fails. An 800 by 800 photo passes the size rule."],
  ["Does n/a fail a required check?", "No. N/A means the check does not apply. Only a required check marked fail holds the lot for that reason."],
  ["What about an optional fail?", "It remains on the checklist and is omitted from the decision reasons."],
  ["When does the saved result change?", "When someone processes a LOT_DECIDE job and inspectEnabled is on. The preview updates immediately, the saved stamp does not."],
  ["What if inspectEnabled is off?", "The job completes, the audit log says the lot was left unchanged, and the status stays where it was."],
  ["Can a supervisor delete a user?", "No. Supervisors cannot delete users and cannot edit role permissions. Admins can."],
  ["Can an inspector see someone else's lot?", "No. Inspectors read and edit their own lots. Supervisors and admins read the whole board."],
];

export default function FaqPage() {
  return (
    <article className="max-w-3xl">
      <Kicker index="08" label="Questions" />
      <Display>Straight answers</Display>
      <div className="mt-8 grid gap-4">
        {faqs.map(([question, answer]) => (
          <section key={question} className="border-2 border-line p-4">
            <h2 className="font-display text-2xl uppercase">{question}</h2>
            <p className="mt-2 text-sm">{answer}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
