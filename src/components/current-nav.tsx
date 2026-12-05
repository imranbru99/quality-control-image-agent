"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string };

function isActive(path: string, href: string) {
  if (href === "/admin" || href === "/lane" || href === "/") return path === href;
  return path === href || path.startsWith(`${href}/`);
}

export function CurrentNav({
  items,
  tone,
  direction = "row",
}: {
  items: NavItem[];
  tone: "ink" | "hazard";
  direction?: "row" | "col";
}) {
  const path = usePathname();
  return (
    <nav className={direction === "col" ? "grid gap-1" : "flex flex-wrap gap-1"} aria-label="Section">
      {items.map((item) => {
        const active = isActive(path, item.href);
        const className =
          tone === "hazard"
            ? active
              ? "bg-black px-2 py-1 text-xs font-semibold uppercase tracking-wide text-white"
              : "px-2 py-1 text-xs font-semibold uppercase tracking-wide text-black"
            : active
              ? "bg-yellow px-2 py-1 text-xs font-semibold uppercase tracking-wide text-black"
              : "px-2 py-1 text-xs font-semibold uppercase tracking-wide text-white";
        return (
          <Link key={item.href} href={item.href} className={className} aria-current={active ? "page" : undefined}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
