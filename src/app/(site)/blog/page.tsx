import type { Metadata } from "next";
import Link from "next/link";
import { Display, Empty, Kicker } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";

export const metadata: Metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
  });
  return (
    <article>
      <Kicker index="12" label="Journal" />
      <Display>Notes from the lane</Display>
      <div className="mt-8 grid gap-4">
        {posts.length === 0 ? <Empty>No published notes yet.</Empty> : null}
        {posts.map((post) => (
          <Link key={post.id} href={`/blog/${post.slug}`} className="ticket block p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em]">
              {formatWhen(post.publishedAt)} · {post.authorName}
            </p>
            <h2 className="mt-2 font-display text-4xl uppercase leading-none">{post.title}</h2>
            <p className="mt-3 text-sm">{post.excerpt}</p>
          </Link>
        ))}
      </div>
    </article>
  );
}
