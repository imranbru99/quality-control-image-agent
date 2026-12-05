import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Empty } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { deleteMessageAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("messages.read");
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div>
      <h1 className="font-display text-5xl uppercase">Contact messages</h1>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <div className="grid gap-3">
        {messages.length === 0 ? <Empty>No messages yet.</Empty> : null}
        {messages.map((message) => (
          <article key={message.id} className="ticket p-4">
            <p className="font-mono text-[11px] uppercase">
              {formatWhen(message.createdAt)} · {message.email}
            </p>
            <h2 className="font-display text-3xl uppercase">{message.subject}</h2>
            <p className="text-sm">{message.name}</p>
            <p className="mt-2 text-sm whitespace-pre-wrap">{message.message}</p>
            <form action={deleteMessageAction} className="mt-3">
              <input type="hidden" name="id" value={message.id} />
              <SubmitButton label="Delete message" variant="ghost" />
            </form>
          </article>
        ))}
      </div>
    </div>
  );
}
