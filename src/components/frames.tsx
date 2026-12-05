import Link from "next/link";
import { logoutAction } from "@/server/auth-actions";
import { CurrentNav, type NavItem } from "@/components/current-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { getSessionUser, requireStaff, requireUser } from "@/server/session";
import { isStaffRole } from "@/lib/permissions";
import { publicBrand } from "@/lib/settings";

export function Logo({ onDark = true }: { onDark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span className="grid h-11 w-11 place-items-center bg-yellow font-display text-2xl text-black">IL</span>
      <span>
        <span className={`block font-display text-2xl uppercase leading-none tracking-wide ${onDark ? "text-white" : "text-ink"}`}>
          Inspect Lane
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-yellow">Lot · Check · Photo</span>
      </span>
    </Link>
  );
}

const siteLinks: NavItem[] = [
  { href: "/method", label: "Method" },
  { href: "/stations", label: "Stations" },
  { href: "/photo-standard", label: "800px" },
  { href: "/samples", label: "Samples" },
  { href: "/pricing", label: "Plans" },
  { href: "/blog", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

export async function SiteFrame({ children }: { children: React.ReactNode }) {
  const [user, brand] = await Promise.all([getSessionUser(), publicBrand()]);
  const deskHref = user && isStaffRole(user.role) ? "/admin" : "/lane";
  return (
    <div className="flex min-h-screen flex-col">
      <div className="hazard h-2" aria-hidden="true" />
      <header className="border-b-2 border-black bg-black text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Logo />
          <div className="hidden md:block">
            <CurrentNav items={siteLinks} tone="ink" />
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <Link href={deskHref} className="bg-yellow px-3 py-1 text-sm font-semibold text-black">
                {user.role === "USER" ? "Lane" : "Board"}
              </Link>
            ) : (
              <Link href="/login" className="bg-yellow px-3 py-1 text-sm font-semibold text-black">
                Sign in
              </Link>
            )}
          </div>
        </div>
        <details className="border-t border-yellow px-4 py-2 md:hidden">
          <summary className="cursor-pointer font-mono text-xs uppercase tracking-[0.16em] text-yellow">Menu</summary>
          <div className="py-2">
            <CurrentNav items={siteLinks} tone="ink" direction="col" />
          </div>
        </details>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        {children}
      </main>
      <footer className="border-t-2 border-line">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3">
          <div>
            <p className="font-display text-2xl uppercase">Inspect Lane</p>
            <p className="mt-2 text-sm text-muted">{brand.plantName}. Checklist plus the pixel size the inspector types.</p>
          </div>
          <div className="text-sm">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em]">Walk the floor</p>
            <div className="mt-2 grid gap-1">
              <Link href="/about">About</Link>
              <Link href="/features">Features</Link>
              <Link href="/faq">Questions</Link>
              <Link href="/accessibility">Accessibility</Link>
            </div>
          </div>
          <div className="text-sm">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em]">Maintainer</p>
            <p className="mt-2">Imran Ahmed</p>
            <p>
              <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>
            </p>
            <p>
              <a href="https://github.com/imranbru99">github.com/imranbru99</a>
            </p>
            <div className="mt-3 flex gap-3">
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

const laneLinks: NavItem[] = [
  { href: "/lane", label: "Lane" },
  { href: "/lots", label: "Lots" },
  { href: "/results", label: "Results" },
  { href: "/notifications", label: "Notices" },
  { href: "/profile", label: "Profile" },
  { href: "/preferences", label: "Notices setup" },
];

export async function LaneFrame({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_1fr]">
      <aside className="border-b-2 border-black bg-yellow text-black md:border-b-0 md:border-r-2">
        <div className="flex items-center justify-between gap-3 px-4 py-4 md:block">
          <Link href="/lane" className="block">
            <span className="font-display text-3xl uppercase leading-none">Lane</span>
            <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.18em]">Inspector desk</span>
          </Link>
          <ThemeToggle />
        </div>
        <div className="px-3 pb-4">
          <CurrentNav items={laneLinks} tone="hazard" direction="col" />
          {isStaffRole(user.role) ? (
            <Link href="/admin" className="mt-3 block bg-black px-2 py-2 text-xs font-semibold uppercase tracking-wide text-white">
              Admin board
            </Link>
          ) : null}
        </div>
        <form action={logoutAction} className="px-3 pb-4">
          <button type="submit" className="text-xs font-semibold uppercase tracking-wide underline">
            Sign out
          </button>
        </form>
        <p className="px-4 pb-4 font-mono text-[11px]">
          {user.name}
          <span className="block">{user.role}</span>
        </p>
      </aside>
      <div>
        <div className="hazard h-2" aria-hidden="true" />
        <main id="main" className="px-4 py-8 md:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

const adminLinks: NavItem[] = [
  { href: "/admin", label: "Board" },
  { href: "/admin/lots", label: "Lots" },
  { href: "/admin/checks", label: "Checks" },
  { href: "/admin/photos", label: "Photos" },
  { href: "/admin/results", label: "Results" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/roles", label: "Roles" },
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/blog", label: "Journal" },
  { href: "/admin/notifications", label: "Notices" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/testimonials", label: "Quotes" },
  { href: "/admin/pricing", label: "Plans" },
];

export async function AdminFrame({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[230px_1fr]">
      <aside className="bg-black text-white lg:min-h-screen">
        <div className="flex items-center justify-between gap-3 px-4 py-4">
          <Link href="/admin">
            <span className="font-display text-3xl uppercase leading-none text-yellow">Board</span>
            <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.18em] text-white">Inspect Lane</span>
          </Link>
          <ThemeToggle />
        </div>
        <div className="px-3 pb-4">
          <CurrentNav items={adminLinks} tone="ink" direction="col" />
          <Link href="/lane" className="mt-3 block bg-yellow px-2 py-2 text-xs font-semibold uppercase tracking-wide text-black">
            Inspector lane
          </Link>
        </div>
        <form action={logoutAction} className="px-4 pb-6">
          <button type="submit" className="text-xs font-semibold uppercase tracking-wide text-yellow underline">
            Sign out {user.name}
          </button>
        </form>
      </aside>
      <div>
        <div className="hazard h-2" aria-hidden="true" />
        <main id="main" className="px-4 py-8 md:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
