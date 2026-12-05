import Link from "next/link";

export default function DeskNotFound() {
  return (
    <article>
      <h1 className="font-display text-5xl uppercase">Ticket not on your lane</h1>
      <p className="mt-3 text-sm">That lot is missing, or it belongs to another inspector.</p>
      <Link href="/lots" className="mt-4 inline-block bg-yellow px-4 py-2 font-semibold text-black">
        Lot board
      </Link>
    </article>
  );
}
