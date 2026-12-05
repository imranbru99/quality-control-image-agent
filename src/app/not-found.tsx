import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-20">
      <div className="hazard mb-6 h-3" />
      <p className="font-mono text-xs uppercase tracking-[0.2em]">Missing tag</p>
      <h1 className="mt-2 font-display text-6xl uppercase leading-none">Not on this lane</h1>
      <p className="mt-4 text-sm">That address is not a ticket, a journal page, or a desk screen.</p>
      <Link href="/" className="mt-6 inline-block bg-yellow px-4 py-2 font-semibold text-black">
        Back to the gate
      </Link>
    </main>
  );
}
