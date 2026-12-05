import { SubmitButton } from "@/components/submit-button";
import { Field, inputClass } from "@/components/ui";
import { createUserAction, updateUserAction } from "@/server/admin-actions";

type RoleOption = { id: string; name: string };

export function UserForm({
  mode,
  roles,
  user,
}: {
  mode: "create" | "edit";
  roles: RoleOption[];
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    title: string;
    roleId: string;
    active: boolean;
    notifyOnFail: boolean;
  };
}) {
  const action = mode === "create" ? createUserAction : updateUserAction;
  return (
    <form action={action} className="ticket grid gap-3 p-4">
      {user ? <input type="hidden" name="userId" value={user.id} /> : null}
      <input type="hidden" name="active" value="false" />
      <input type="hidden" name="notifyOnFail" value="false" />
      <Field label="Name">
        <input className={inputClass} name="name" required defaultValue={user?.name ?? ""} />
      </Field>
      <Field label="Email">
        <input className={inputClass} name="email" type="email" required defaultValue={user?.email ?? ""} />
      </Field>
      <Field label="Phone">
        <input className={inputClass} name="phone" defaultValue={user?.phone ?? ""} />
      </Field>
      <Field label="Title">
        <input className={inputClass} name="title" defaultValue={user?.title ?? ""} />
      </Field>
      <Field label="Role">
        <select className={inputClass} name="roleId" defaultValue={user?.roleId ?? roles[0]?.id}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label={mode === "create" ? "Password" : "New password"} hint={mode === "edit" ? "Leave blank to keep the current password." : "At least 8 characters."}>
        <input className={inputClass} name="password" type="password" required={mode === "create"} autoComplete="new-password" />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" value="true" defaultChecked={user?.active ?? true} />
        Active
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="notifyOnFail" value="true" defaultChecked={user?.notifyOnFail ?? true} />
        Fail notices
      </label>
      <SubmitButton label={mode === "create" ? "Create user" : "Save user"} />
    </form>
  );
}
