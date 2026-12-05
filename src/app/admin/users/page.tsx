import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { Empty } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("users.read");
  const users = await prisma.user.findMany({
    include: { role: true, _count: { select: { lots: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-5xl uppercase">Users</h1>
        <Link href="/admin/users/new" className="bg-yellow px-4 py-2 font-semibold text-black">
          New user
        </Link>
      </div>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <div className="overflow-x-auto border-2 border-line">
        {users.length === 0 ? (
          <Empty>No users.</Empty>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-black text-white">
              <tr>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Name</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Email</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Role</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Lots</th>
                <th className="px-3 py-2 font-mono text-[11px] uppercase">Active</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t-2 border-line">
                  <td className="px-3 py-2">
                    <Link className="underline" href={`/admin/users/${user.id}`}>
                      {user.name}
                    </Link>
                  </td>
                  <td className="px-3 py-2">{user.email}</td>
                  <td className="px-3 py-2">{user.role.name}</td>
                  <td className="px-3 py-2">{user._count.lots}</td>
                  <td className="px-3 py-2">{user.active ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
