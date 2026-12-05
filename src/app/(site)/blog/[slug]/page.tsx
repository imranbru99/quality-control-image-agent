import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Kicker, RichText } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  return { title: post?.title ?? "Journal", description: post?.excerpt };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) notFound();
  return (
    <article className="max-w-3xl">
      <Kicker index="Journal" label={formatWhen(post.publishedAt)} />
      <h1 className="mt-3 font-display text-5xl uppercase leading-[0.9]">{post.title}</h1>
      <p className="mt-3 font-mono text-xs uppercase tracking-[0.14em]">{post.authorName}</p>
      <p className="mt-4 text-lg">{post.excerpt}</p>
      <div className="mt-6">
        <RichText text={post.content} />
      </div>
      <p className="mt-8 text-sm">
        <Link href="/blog" className="underline">
          All notes
        </Link>
      </p>
    </article>
  );
}
