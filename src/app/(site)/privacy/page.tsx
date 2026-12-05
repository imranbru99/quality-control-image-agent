import type { Metadata } from "next";
import { Display, Kicker } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="prose-lane max-w-3xl">
      <Kicker index="10" label="Privacy" />
      <Display>What the lane stores</Display>
      <p>
        An account stores a name, email, optional phone, job title, a bcrypt password hash, a role, and whether fail notices are on. The session is an httpOnly cookie named inspect_lane_session. It expires after seven days.
      </p>
      <p>
        A lot stores the product identity, the checklist results, and photo metadata: filename, width, height, and note. Image bytes are not uploaded. Inspection results store pass or fail and the reason lines. The audit log stores who did what, and when.
      </p>
      <p>
        The contact form stores the name, email, subject, and message you send. Journal posts and testimonials are the words an editor publishes. Settings store the plant name, the public company name, the support email, and the inspectEnabled flag.
      </p>
      <p>
        This copy of the desk uses a SQLite file on the machine that runs it. There is no separate analytics vendor. To ask for a correction or a deletion of a contact message, write me@imrandev.bd.
      </p>
    </article>
  );
}
