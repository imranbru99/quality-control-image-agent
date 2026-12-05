import type { Metadata } from "next";
import { Display, Kicker } from "@/components/ui";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="prose-lane max-w-3xl">
      <Kicker index="11" label="Terms" />
      <Display>The stamp is a record, not a release</Display>
      <p>
        Inspect Lane records what an inspector enters. A pass means every required check was pass or n/a and every photo short side met 800 pixels, using the numbers on the ticket. It does not mean a person looked at the image file, and it does not replace the plant&apos;s quality system.
      </p>
      <p>
        You are responsible for the values you type. A wrong pixel size or a check marked pass in error will produce a wrong stamp. Supervisors can see that history in the audit log. Deleting a lot removes its checks, photos, and result.
      </p>
      <p>
        Accounts are for the people the plant names. Do not share a password. Admins may turn an account off. The job queue is part of the desk: leaving jobs unprocessed leaves lots open even when the preview already shows a fail.
      </p>
      <p>Questions about these terms go to me@imrandev.bd.</p>
    </article>
  );
}
