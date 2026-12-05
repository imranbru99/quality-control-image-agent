"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-20">
      <p className="bg-yellow px-2 py-1 font-mono text-xs uppercase text-black">Lane fault</p>
      <h1 className="mt-4 font-display text-5xl uppercase">The screen did not finish</h1>
      <p className="mt-3 text-sm">Try the same page again. The ticket you were editing is still in the database if the save completed.</p>
      <button type="button" onClick={reset} className="mt-6 border-2 border-black bg-black px-4 py-2 text-sm font-semibold text-white">
        Try again
      </button>
    </main>
  );
}
