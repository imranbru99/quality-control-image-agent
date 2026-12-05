import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Field, inputClass } from "@/components/ui";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { PageQuery } from "@/lib/types";
import { updateRoleAction } from "@/server/admin-actions";
import { requireStaff } from "@/server/session";

export const metadata: Metadata = { title: "Role" };

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const actor = await requireStaff();
  const { id } = await params;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const held = new Set(role.permissions.map((row) => row.permissionId));
  const editable = can(actor, "roles.write") && role.name !== "ADMIN";
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-5xl uppercase">{role.name}</h1>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      {role.name === "ADMIN" ? (
        <p className="mb-4 border-2 border-black bg-yellow px-3 py-2 text-sm text-black">
          The admin role keeps every permission. Edit the supervisor or inspector role instead.
        </p>
      ) : null}
      {!can(actor, "roles.write") ? (
        <p className="mb-4 border-2 border-line px-3 py-2 text-sm">Supervisors can read roles. They cannot edit them.</p>
      ) : null}
      {editable ? (
        <form action={updateRoleAction} className="grid gap-4">
          <input type="hidden" name="roleId" value={role.id} />
          <Field label="Description">
            <textarea className={inputClass} name="description" required rows={3} defaultValue={role.description} />
          </Field>
          <fieldset className="grid gap-2">
            <legend className="font-mono text-[11px] uppercase tracking-[0.16em]">Permissions</legend>
            {permissions.map((permission) => {
              const locked = role.name === "STAFF" && (permission.key === "users.delete" || permission.key === "roles.write");
              return (
                <label key={permission.id} className="border-2 border-line px-3 py-2 text-sm">
                  <span className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      name="permission"
                      value={permission.key}
                      defaultChecked={held.has(permission.id)}
                      disabled={locked}
                    />
                    <span>
                      <span className="font-semibold">{permission.name}</span>
                      <span className="mt-1 block text-muted">{permission.description}</span>
                      {locked ? <span className="mt-1 block">Kept off the supervisor role.</span> : null}
                    </span>
                  </span>
                </label>
              );
            })}
          </fieldset>
          <SubmitButton label="Save role" />
        </form>
      ) : (
        <ul className="grid gap-2">
          {permissions.map((permission) => (
            <li key={permission.id} className="border-2 border-line px-3 py-2 text-sm">
              <span className="font-mono text-[11px]">{held.has(permission.id) ? "ON" : "OFF"}</span>
              <span className="mt-1 block font-semibold">{permission.name}</span>
              <span className="block text-muted">{permission.description}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
