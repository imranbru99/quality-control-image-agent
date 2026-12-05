import type { Metadata } from "next";
import Link from "next/link";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Display, Field, Kicker, inputClass } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { loginAction } from "@/server/auth-actions";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const nextPath = firstQuery(query.next) || "";
  return (
    <div className="mx-auto max-w-md">
      <Kicker index="14" label="Sign in" />
      <Display>Badge in</Display>
      <p className="mt-3 text-sm">
        Seeded desks: admin@inspect.test / Admin12345!, staff@inspect.test / Staff12345!, user@inspect.test / User12345!.
      </p>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <form action={loginAction} className="ticket grid gap-4 p-4">
        <input type="hidden" name="next" value={nextPath} />
        <Field label="Email">
          <input className={inputClass} name="email" type="email" required autoComplete="username" />
        </Field>
        <Field label="Password">
          <input className={inputClass} name="password" type="password" required autoComplete="current-password" />
        </Field>
        <SubmitButton label="Sign in" pendingLabel="Checking…" />
      </form>
      <p className="mt-4 text-sm">
        New inspector? <Link href="/register">Open an account</Link>
      </p>
    </div>
  );
}
