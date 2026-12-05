import { SubmitButton } from "@/components/submit-button";
import { Field, inputClass } from "@/components/ui";
import { savePostAction } from "@/server/admin-actions";

export function BlogForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  return (
    <form action={savePostAction} className="grid gap-3">
      {post ? <input type="hidden" name="postId" value={post.id} /> : null}
      <Field label="Title">
        <input className={inputClass} name="title" required defaultValue={post?.title ?? ""} />
      </Field>
      <Field label="Slug" hint="lowercase-words">
        <input className={inputClass} name="slug" required defaultValue={post?.slug ?? ""} />
      </Field>
      <Field label="Author">
        <input className={inputClass} name="authorName" required defaultValue={post?.authorName ?? ""} />
      </Field>
      <Field label="Excerpt">
        <textarea className={inputClass} name="excerpt" required rows={3} defaultValue={post?.excerpt ?? ""} />
      </Field>
      <Field label="Body" hint="Blank line between paragraphs. Start a line with # for a heading, or - for a list.">
        <textarea className={inputClass} name="content" required rows={14} defaultValue={post?.content ?? ""} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" value="yes" defaultChecked={post?.published ?? false} />
        Published
      </label>
      <SubmitButton label={post ? "Save post" : "Create post"} />
    </form>
  );
}
