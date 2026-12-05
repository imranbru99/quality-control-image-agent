import Link from "next/link";

export default function SiteNotFound() {
  return (
    <article className="max-w-xl">
      <p className="font-mono text-xs uppercase tracking-[0.18em]">Missing page</p>
      <h1 className="mt-2 font-display text-5xl uppercase">That page is not posted</h1>
      <p className="mt-3 text-sm">The journal slug or public address does not match a page on the gate.</p>
      <Link href="/" className="mt-4 inline-block underline">
        Gate
      </Link>
    </article>
  );
}
