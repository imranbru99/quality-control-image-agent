import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireStaff } from "@/server/session";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage() {
  await requireStaff();
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div>
      <h1 className="font-display text-5xl uppercase">Roles</h1>
      <p className="mt-2 max-w-2xl text-sm">
        Supervisors can read this matrix. Only an admin can change it. The supervisor role cannot receive user deletion or role editing.
      </p>
      <div className="mt-6 grid gap-3">
        {roles.map((role) => (
          <Link key={role.id} href={`/admin/roles/${role.id}`} className="ticket block p-4">
            <p className="font-display text-3xl uppercase">{role.name}</p>
            <p className="mt-1 text-sm">{role.description}</p>
            <p className="mt-2 font-mono text-[11px] uppercase">
              {role._count.users} users · {role._count.permissions} permissions
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
