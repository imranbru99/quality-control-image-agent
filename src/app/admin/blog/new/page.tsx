import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { BlogForm } from "@/components/blog-form";
import type { PageQuery } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("blog.write");
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-5xl uppercase">New post</h1>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <BlogForm />
    </div>
  );
}
