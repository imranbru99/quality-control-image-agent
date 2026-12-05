import Link from "next/link";

export default function AdminNotFound() {
  return (
    <article>
      <h1 className="font-display text-5xl uppercase">Not on the board</h1>
      <p className="mt-3 text-sm">That admin record does not exist.</p>
      <Link href="/admin" className="mt-4 inline-block bg-yellow px-4 py-2 font-semibold text-black">
        Board
      </Link>
    </article>
  );
}
