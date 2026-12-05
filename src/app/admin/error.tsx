"use client";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <article>
      <h1 className="font-display text-5xl uppercase">The board screen failed</h1>
      <p className="mt-3 text-sm">Try again. Role and user changes only stick when the save notice appears.</p>
      <button type="button" onClick={reset} className="mt-4 bg-yellow px-4 py-2 font-semibold text-black">
        Try again
      </button>
    </article>
  );
}
