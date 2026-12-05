import Link from "next/link";
import { Display, Kicker } from "@/components/ui";
import { prisma } from "@/lib/db";
import { SHORT_SIDE_MIN } from "@/lib/decide";
import { publicBrand } from "@/lib/settings";

export default async function HomePage() {
  const [brand, posts, quotes] = await Promise.all([
    publicBrand(),
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: brand.companyName,
    applicationCategory: "BusinessApplication",
    description: "Inspection desk that records checklist results and photo pixel sizes, then passes or fails the lot from those records.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  }).replace(/</g, "\\u003c");

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <section className="grid items-end gap-8 lg:grid-cols-[1.4fr_0.8fr]">
        <div>
          <Kicker index="00" label={`${brand.plantName} gate`} />
          <Display>Record the lot. Mark the checks. File the photo size.</Display>
          <p className="mt-5 max-w-xl text-lg">
            {brand.companyName} is the desk an inspector uses at the end of a lane. A lot fails when any required check is fail, or when a photo&apos;s short side is under {SHORT_SIDE_MIN} pixels. The inspector types that size. The desk does not look at the picture.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/register" className="bg-yellow px-4 py-3 font-semibold text-black">
              Open an inspector account
            </Link>
            <Link href="/method" className="border-2 border-line px-4 py-3 font-semibold">
              Read the decision rule
            </Link>
          </div>
        </div>
        <aside className="ticket p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em]">Hold rule</p>
          <p className="mt-3 font-display text-4xl uppercase leading-none">Short side under {SHORT_SIDE_MIN}px fails the lot</p>
          <ul className="mt-4 grid gap-2 text-sm">
            <li>Label present, seal intact, count matches.</li>
            <li>Required fail holds the lot. N/A does not.</li>
            <li>Optional fails are noted on the checklist and ignored by the decision.</li>
            <li>No neural net. No image upload. Pixel numbers only.</li>
          </ul>
        </aside>
      </section>

      <section className="mt-14 grid gap-4 md:grid-cols-3">
        {[
          ["01", "Open the lot", "Code, product, SKU, station, and quantity. Three checks start as n/a until the inspector marks them."],
          ["02", "File the photo record", "Filename, width, height, and a note about where those numbers came from. The file itself stays on the camera."],
          ["03", "Queue LOT_DECIDE", "The job writes pass or fail and the reasons. Turn inspectEnabled off and the job leaves the lot alone."],
        ].map(([index, title, copy]) => (
          <article key={index} className="border-2 border-line p-4">
            <p className="font-mono text-xs text-black">
              <span className="bg-yellow px-1">{index}</span>
            </p>
            <h2 className="mt-3 font-display text-3xl uppercase">{title}</h2>
            <p className="mt-2 text-sm">{copy}</p>
          </article>
        ))}
      </section>

      <section className="mt-14 grid gap-6 lg:grid-cols-2">
        <div>
          <Kicker index="Journal" label="From the floor" />
          <div className="mt-4 grid gap-3">
            {posts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`} className="ticket block p-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em]">{post.authorName}</p>
                <h2 className="mt-1 font-display text-3xl uppercase leading-none">{post.title}</h2>
                <p className="mt-2 text-sm">{post.excerpt}</p>
              </Link>
            ))}
            {posts.length === 0 ? <p className="text-sm">The journal is empty until an editor publishes a post.</p> : null}
          </div>
        </div>
        <div>
          <Kicker index="Floor" label="What plants say" />
          <div className="mt-4 grid gap-3">
            {quotes.map((quote) => (
              <blockquote key={quote.id} className="border-l-4 border-yellow bg-soft p-4">
                <p className="text-sm">{quote.quote}</p>
                <footer className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em]">
                  {quote.name} · {quote.role}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
