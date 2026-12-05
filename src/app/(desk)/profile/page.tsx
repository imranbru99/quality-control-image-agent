import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Field, Kicker, inputClass } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { changePasswordAction, updateProfileAction } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  return (
    <div className="max-w-xl">
      <Kicker index="Profile" label={user.role} />
      <h1 className="mt-2 font-display text-5xl uppercase">Your badge</h1>
      <p className="mt-2 text-sm">{user.email}</p>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <form action={updateProfileAction} className="ticket grid gap-3 p-4">
        <Field label="Name">
          <input className={inputClass} name="name" required defaultValue={user.name} />
        </Field>
        <Field label="Title">
          <input className={inputClass} name="title" defaultValue={user.title} />
        </Field>
        <Field label="Phone">
          <input className={inputClass} name="phone" defaultValue={user.phone} />
        </Field>
        <SubmitButton label="Save profile" />
      </form>
      <form action={changePasswordAction} className="ticket mt-6 grid gap-3 p-4">
        <h2 className="font-display text-3xl uppercase">Password</h2>
        <Field label="Current password">
          <input className={inputClass} name="current" type="password" required autoComplete="current-password" />
        </Field>
        <Field label="New password">
          <input className={inputClass} name="next" type="password" required autoComplete="new-password" />
        </Field>
        <Field label="Confirm new password">
          <input className={inputClass} name="confirm" type="password" required autoComplete="new-password" />
        </Field>
        <SubmitButton label="Update password" variant="black" />
      </form>
    </div>
  );
}
