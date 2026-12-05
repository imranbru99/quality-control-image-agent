import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { UserForm } from "@/components/user-form";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { PageQuery } from "@/lib/types";
import { deleteUserAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "User" };

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true, _count: { select: { lots: true } } } });
  if (!user) notFound();
  const locked = actor.role !== "ADMIN" && user.role.name === "ADMIN";
  const roles = await prisma.role.findMany({
    where: actor.role === "ADMIN" ? {} : { name: { not: "ADMIN" } },
    orderBy: { name: "asc" },
  });
  const canDelete = can(actor, "users.delete") && actor.id !== user.id;
  return (
    <div className="max-w-xl">
      <h1 className="font-display text-5xl uppercase">{user.name}</h1>
      <p className="mt-2 text-sm">
        {user.email} · {user.role.name} · {user._count.lots} lot{user._count.lots === 1 ? "" : "s"}
      </p>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      {locked ? (
        <p className="border-2 border-black bg-yellow px-3 py-2 text-sm text-black">
          Supervisors can read an admin account. They cannot change it or delete users.
        </p>
      ) : can(actor, "users.write") ? (
        <UserForm
          mode="edit"
          roles={roles}
          user={{
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            title: user.title,
            roleId: user.roleId,
            active: user.active,
            notifyOnFail: user.notifyOnFail,
          }}
        />
      ) : (
        <p className="text-sm">You can read this account. Editing needs the user-edit permission.</p>
      )}
      {canDelete ? (
        <form action={deleteUserAction} className="mt-4">
          <input type="hidden" name="userId" value={user.id} />
          <p className="mb-2 text-sm">Deletion is refused while this person still owns lots, and the last active admin cannot be removed.</p>
          <SubmitButton label="Delete user" variant="ghost" />
        </form>
      ) : actor.role !== "ADMIN" ? (
        <p className="mt-4 text-sm">Supervisors cannot delete users. An admin can, once the lots are moved.</p>
      ) : (
        <p className="mt-4 text-sm">You cannot delete your own account.</p>
      )}
    </div>
  );
}
