import type { Metadata } from "next";
import Link from "next/link";
import { Display, Empty, Kicker } from "@/components/ui";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Plans" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article>
      <Kicker index="07" label="Plans" />
      <Display>Pick a bay, not a detector</Display>
      <p className="mt-4 max-w-2xl text-sm">
        Plans describe how many people sit on the desk. This app does not charge a card. Ask the maintainer if the plant wants a hosted bay.
      </p>
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {plans.length === 0 ? <Empty>No plans are published.</Empty> : null}
        {plans.map((plan) => (
          <section key={plan.id} className={plan.highlighted ? "ticket bg-yellow p-5 text-black" : "ticket p-5"}>
            <h2 className="font-display text-4xl uppercase">{plan.name}</h2>
            <p className="mt-2 font-display text-5xl leading-none">
              {plan.price}
              <span className="ml-1 font-sans text-sm">{plan.period}</span>
            </p>
            <p className="mt-3 text-sm">{plan.description}</p>
            <ul className="mt-4 grid gap-2 text-sm">
              {plan.features.split("\n").filter(Boolean).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-6 text-sm">
        <Link href="/contact" className="underline">
          Write the desk about a plan
        </Link>
      </p>
    </article>
  );
}
