import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Field, inputClass } from "@/components/ui";
import { SHORT_SIDE_MIN } from "@/lib/decide";
import type { PageQuery } from "@/lib/types";
import { getSetting } from "@/lib/settings";
import { updateSettingsAction } from "@/server/admin-actions";
import { can } from "@/lib/permissions";
import { requireStaff } from "@/server/session";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requireStaff();
  const [companyName, supportEmail, plantName, enabled] = await Promise.all([
    getSetting("companyName", "Inspect Lane"),
    getSetting("supportEmail", "me@imrandev.bd"),
    getSetting("plantName", "North Shed"),
    getSetting("inspectEnabled", "true"),
  ]);
  return (
    <div className="max-w-xl">
      <h1 className="font-display text-5xl uppercase">Plant settings</h1>
      <p className="mt-2 text-sm">
        The short-side rule is fixed at {SHORT_SIDE_MIN} pixels in the decision code. inspectEnabled is the switch that lets LOT_DECIDE write a result.
      </p>
      <div className="mt-4">
        <QueryFlash searchParams={searchParams} />
      </div>
      {can(actor, "settings.write") ? (
        <form action={updateSettingsAction} className="ticket grid gap-3 p-4">
          <Field label="Company name">
            <input className={inputClass} name="companyName" required defaultValue={companyName} />
          </Field>
          <Field label="Plant name">
            <input className={inputClass} name="plantName" required defaultValue={plantName} />
          </Field>
          <Field label="Support email">
            <input className={inputClass} name="supportEmail" type="email" required defaultValue={supportEmail} />
          </Field>
          <input type="hidden" name="inspectEnabled" value="false" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="inspectEnabled" value="true" defaultChecked={enabled === "true"} />
            inspectEnabled — write pass or fail when a job runs
          </label>
          <SubmitButton label="Save settings" />
        </form>
      ) : (
        <p className="text-sm">You can see settings. Changing them needs the settings permission.</p>
      )}
    </div>
  );
}
