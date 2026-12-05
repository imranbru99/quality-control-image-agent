import type { Metadata } from "next";
import Link from "next/link";
import { Display, Kicker } from "@/components/ui";

export const metadata: Metadata = { title: "Forbidden", robots: { index: false, follow: false } };

export default function ForbiddenPage() {
  return (
    <article className="max-w-xl">
      <Kicker index="403" label="Hold" />
      <Display>That door is closed</Display>
      <p className="mt-4 text-sm">
        Your role does not include this action. Inspectors stay on the lane. Supervisors cannot edit roles or delete users. Ask an admin if the plant meant to grant access.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/lane" className="bg-yellow px-4 py-2 font-semibold text-black">
          Back to the lane
        </Link>
        <Link href="/" className="border-2 border-line px-4 py-2 font-semibold">
          Gate
        </Link>
      </div>
    </article>
  );
}
