import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Display, Field, Kicker, inputClass } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { registerAction } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Register", robots: { index: false, follow: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  return (
    <div className="mx-auto max-w-md">
      <Kicker index="15" label="Register" />
      <Display>Join the lane</Display>
      <p className="mt-3 text-sm">New accounts are inspectors. They file their own lots. A supervisor upgrades a role from the board.</p>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <form action={registerAction} className="ticket grid gap-4 p-4">
        <Field label="Name">
          <input className={inputClass} name="name" required autoComplete="name" />
        </Field>
        <Field label="Email">
          <input className={inputClass} name="email" type="email" required autoComplete="email" />
        </Field>
        <Field label="Password">
          <input className={inputClass} name="password" type="password" required autoComplete="new-password" />
        </Field>
        <Field label="Confirm password">
          <input className={inputClass} name="confirm" type="password" required autoComplete="new-password" />
        </Field>
        <SubmitButton label="Create account" pendingLabel="Creating…" />
      </form>
      <p className="mt-4 text-sm">
        Already badged in? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}
