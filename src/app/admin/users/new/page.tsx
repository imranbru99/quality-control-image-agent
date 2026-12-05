import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { UserForm } from "@/components/user-form";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New user" };

export default async function NewUserPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({
    where: actor.role === "ADMIN" ? {} : { name: { not: "ADMIN" } },
    orderBy: { name: "asc" },
  });
  return (
    <div className="max-w-xl">
      <h1 className="font-display text-5xl uppercase">New user</h1>
      <p className="mt-2 text-sm">Supervisors can create inspectors and other supervisors. Only an admin can create an admin.</p>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <UserForm mode="create" roles={roles} />
    </div>
  );
}
