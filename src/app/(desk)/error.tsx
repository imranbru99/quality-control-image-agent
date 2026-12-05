"use client";

export default function DeskError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <article>
      <h1 className="font-display text-5xl uppercase">The lane screen failed</h1>
      <p className="mt-3 text-sm">Your last saved checklist is still stored if the button finished. Try the screen again.</p>
      <button type="button" onClick={reset} className="mt-4 bg-yellow px-4 py-2 font-semibold text-black">
        Try again
      </button>
    </article>
  );
}
