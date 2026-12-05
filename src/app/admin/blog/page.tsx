import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { Empty } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Journal admin" };

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("blog.write");
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-5xl uppercase">Journal</h1>
        <Link href="/admin/blog/new" className="bg-yellow px-4 py-2 font-semibold text-black">
          New post
        </Link>
      </div>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <div className="grid gap-3">
        {posts.length === 0 ? <Empty>No posts.</Empty> : null}
        {posts.map((post) => (
          <Link key={post.id} href={`/admin/blog/${post.id}`} className="ticket block p-4">
            <p className="font-mono text-[11px] uppercase">{post.published ? "Published" : "Draft"}</p>
            <h2 className="font-display text-3xl uppercase">{post.title}</h2>
            <p className="text-sm">{post.slug}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
