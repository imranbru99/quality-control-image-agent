import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QueryFlash } from "@/components/query-flash";
import { BlogForm } from "@/components/blog-form";
import { SubmitButton } from "@/components/submit-button";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { deletePostAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-5xl uppercase">Edit post</h1>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <BlogForm post={post} />
      <form action={deletePostAction} className="mt-4">
        <input type="hidden" name="postId" value={post.id} />
        <SubmitButton label="Delete post" variant="ghost" />
      </form>
    </div>
  );
}
