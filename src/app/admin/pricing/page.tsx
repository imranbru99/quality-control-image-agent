import type { Metadata } from "next";
import { QueryFlash } from "@/components/query-flash";
import { SubmitButton } from "@/components/submit-button";
import { Field, inputClass } from "@/components/ui";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { deletePlanAction, savePlanAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Plans" };

export default async function AdminPricingPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("content.write");
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="font-display text-5xl uppercase">Plans</h1>
        <p className="mt-2 text-sm">One feature per line. The public page does not take payment.</p>
        <div className="mt-4">
          <QueryFlash searchParams={searchParams} />
        </div>
      </div>
      {plans.map((plan) => (
        <div key={plan.id} className="grid gap-2">
          <form action={savePlanAction} className="ticket grid gap-3 p-4">
            <input type="hidden" name="id" value={plan.id} />
            <input type="hidden" name="highlighted" value="false" />
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Name">
                <input className={inputClass} name="name" required defaultValue={plan.name} />
              </Field>
              <Field label="Price">
                <input className={inputClass} name="price" required defaultValue={plan.price} />
              </Field>
              <Field label="Period">
                <input className={inputClass} name="period" required defaultValue={plan.period} />
              </Field>
            </div>
            <Field label="Description">
              <input className={inputClass} name="description" required defaultValue={plan.description} />
            </Field>
            <Field label="Features">
              <textarea className={inputClass} name="features" required rows={4} defaultValue={plan.features} />
            </Field>
            <Field label="Sort">
              <input className={inputClass} name="sortOrder" type="number" min={0} defaultValue={plan.sortOrder} />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="highlighted" value="true" defaultChecked={plan.highlighted} />
              Highlight on the public page
            </label>
            <SubmitButton label="Save plan" />
          </form>
          <form action={deletePlanAction}>
            <input type="hidden" name="id" value={plan.id} />
            <SubmitButton label={`Remove ${plan.name}`} variant="ghost" />
          </form>
        </div>
      ))}
      <form action={savePlanAction} className="ticket grid gap-3 p-4">
        <h2 className="font-display text-3xl uppercase">Add a plan</h2>
        <input type="hidden" name="highlighted" value="false" />
        <Field label="Name">
          <input className={inputClass} name="name" required />
        </Field>
        <Field label="Price">
          <input className={inputClass} name="price" required placeholder="$0" />
        </Field>
        <Field label="Period">
          <input className={inputClass} name="period" required placeholder="per plant / month" />
        </Field>
        <Field label="Description">
          <input className={inputClass} name="description" required />
        </Field>
        <Field label="Features">
          <textarea className={inputClass} name="features" required rows={4} />
        </Field>
        <Field label="Sort">
          <input className={inputClass} name="sortOrder" type="number" min={0} defaultValue={plans.length} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="highlighted" value="true" />
          Highlight
        </label>
        <SubmitButton label="Add plan" />
      </form>
    </div>
  );
}
