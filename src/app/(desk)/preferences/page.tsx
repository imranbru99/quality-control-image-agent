import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Kicker } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { updatePreferencesAction } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Notice setup" };

export default async function PreferencesPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  return (
    <div className="max-w-xl">
      <Kicker index="Setup" label="Fail notices" />
      <h1 className="mt-2 font-display text-5xl uppercase">When a lot fails</h1>
      <p className="mt-3 text-sm">
        A failed decision notifies you, and it notifies active supervisors who leave this on. Pass decisions stay quiet.
      </p>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      <form action={updatePreferencesAction} className="ticket grid gap-4 p-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="notifyOnFail" value="yes" defaultChecked={user.notifyOnFail} />
          Send me a notice when a lot I should hear about fails
        </label>
        <SubmitButton label="Save preference" />
      </form>
    </div>
  );
}
