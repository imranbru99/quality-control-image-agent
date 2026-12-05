import type { Metadata } from "next";
import Link from "next/link";
import { Display, Kicker } from "@/components/ui";

export const metadata: Metadata = { title: "Server error", robots: { index: false, follow: false } };

export default function ServerErrorPage() {
  return (
    <article className="max-w-xl">
      <Kicker index="Hold" label="Server" />
      <Display>The desk could not finish that request</Display>
      <p className="mt-4 text-sm">
        Use this page when a failure needs a stable address. The app does not publish a /500 route. Try the lane again, or write me@imrandev.bd if the same ticket keeps failing.
      </p>
      <Link href="/" className="mt-6 inline-block bg-yellow px-4 py-2 font-semibold text-black">
        Return to the gate
      </Link>
    </article>
  );
}
