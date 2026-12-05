import type { Metadata } from "next";
import { Display, Kicker } from "@/components/ui";

export const metadata: Metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <article className="prose-lane max-w-3xl">
      <Kicker index="09" label="Accessibility" />
      <Display>Floor contrast, keyboard first</Display>
      <p>
        The desk is black, white, and safety yellow. Yellow is a fill behind black text, or a mark on a black bar. Body text stays black on white, or white on black, so the yellow never carries a sentence by itself.
      </p>
      <p>
        Pages use real headings, labeled fields, and buttons that say what they save. Focus is a black outline with a yellow halo. A skip link jumps to the main column. The menu on a small screen is a disclosure, so it works without a script beyond the theme switch.
      </p>
      <p>
        Night lane flips the paper to black and the ink to white. The yellow stays yellow with black type. Motion on the pass and fail stamps stops when the browser asks for reduced motion. Print drops the navigation and keeps the ticket.
      </p>
      <p>If a screen is hard to use, write me@imrandev.bd with the page address and what you expected to happen.</p>
    </article>
  );
}
