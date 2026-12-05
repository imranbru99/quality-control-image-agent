"use client";

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <article>
      <h1 className="font-display text-5xl uppercase">The gate page failed</h1>
      <p className="mt-3 text-sm">Try it again. If the journal or the sample board is the problem, the database may be offline.</p>
      <button type="button" onClick={reset} className="mt-4 bg-yellow px-4 py-2 font-semibold text-black">
        Try again
      </button>
    </article>
  );
}
