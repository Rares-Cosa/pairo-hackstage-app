"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import type { Me } from "@contract/api";
import { api, USE_MOCK } from "../api-client";
import { Icon } from "../icons";
import { ChatDock } from "../swipe/chat";
import { swipe } from "../swipe/store";
import { useAsync } from "../use-async";
import { Bell } from "./bell";
import { BrandMark } from "./brand-mark";
import { ButtonLink } from "./button";
import { Loading } from "./states";

type NavItem = { href: string; label: string; also?: string[] };

/** Business menu (Rareș, 12.12): no "Oferte" and no separate business page; the brief flow counts under "Brief nou". */
const BUSINESS_NAV: NavItem[] = [
  { href: "/centru", label: "Acasă" },
  { href: "/cereri", label: "Cereri" },
  { href: "/creatori", label: "Creatori" },
  { href: "/brief", label: "Brief nou", also: ["/potriviri", "/campanie", "/colaborari"] },
];
const PARTY_NAV: NavItem[] = [
  { href: "/centru", label: "Acasă" },
  { href: "/afaceri", label: "Afaceri" },
  { href: "/oferte", label: "Oferte", also: ["/colaborari"] },
];
const HELP: NavItem = { href: "/ce-face", label: "Cum funcționează" };

/** The logged-in account's own public profile ("Profil" in the menu); null for roles without one. */
export function ownProfileHref(me: Me): string | null {
  if (me.role === "business") return `/afaceri/${me.profileId ?? "bz-01"}`;
  if (me.role === "creator") return `/creatori/${me.profileId ?? "cr-01"}`;
  return null;
}

function menuFor(me: Me): NavItem[] {
  const base = me.role === "business" ? BUSINESS_NAV : PARTY_NAV.filter((item) => me.role !== "event" || item.href !== "/afaceri");
  const own = ownProfileHref(me);
  return [...base, ...(own ? [{ href: own, label: "Profil", also: me.role === "business" ? ["/afacere"] : [] }] : []), HELP];
}

/** Active = this page or one of its sub-pages; another party's profile counts under the list it came from. */
function isActive(item: NavItem, pathname: string, own: string | null): boolean {
  if (pathname === own) return item.href === own;
  return pathname.startsWith(item.href) || (item.also ?? []).some((p) => pathname === p || pathname.startsWith(p));
}

/** Header + session for every signed-in screen. Children get the logged-in user. */
export function AppShell({ children }: { children: (me: Me) => ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state } = useAsync("me", api.me);

  if (state.status === "loading") return <Centered><Loading label="Se deschide contul…" /></Centered>;
  if (state.status === "error") {
    return (
      <Centered>
        <div className="flex max-w-md flex-col items-center gap-4 text-center">
          <h1 className="text-xl font-semibold">Intrați în cont</h1>
          <p className="text-base text-muted-foreground">{state.error}</p>
          <ButtonLink href="/intra">Mergeți la autentificare</ButtonLink>
        </div>
      </Centered>
    );
  }

  const me = state.data;
  const nav = menuFor(me);
  const own = ownProfileHref(me);
  const logout = async () => {
    await api.logout();
    router.push("/intra");
  };

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-border bg-background">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 md:flex-nowrap md:px-8">
          <Link href={nav[0]?.href ?? "/"} aria-label="Pairo, acasă">
            <BrandMark />
          </Link>
          {/* Phone: the menu drops to its own full-width row and wraps, so no link is cut off. */}
          <nav aria-label="Meniu" className="order-last flex w-full flex-wrap items-center gap-1 md:order-none md:w-auto md:min-w-0 md:flex-1 md:flex-nowrap">
            {nav.map((item) => {
              const active = isActive(item, pathname, own);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full px-3 py-2 text-base whitespace-nowrap ${active ? "bg-muted font-semibold" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <span className="ml-auto hidden text-sm text-muted-foreground lg:inline">{me.email}</span>
          <span className="ml-auto md:hidden" aria-hidden="true" />
          <Bell />
          <button type="button" onClick={logout} aria-label="Ieșiți din cont" className="inline-flex size-11 items-center justify-center rounded-full hover:bg-muted">
            <Icon name="log-out" size={20} />
          </button>
        </div>
      </header>
      <Page>{children(me)}</Page>
      <ChatDock me={me} />
      {USE_MOCK && (
        <footer className="mx-auto w-full max-w-6xl px-4 pb-8 text-sm text-muted-foreground md:px-8">
          Date fictive (mod demo).{" "}
          <button type="button" className="underline" onClick={() => void api.resetDemo().then(() => { swipe.reset(); router.push("/centru"); })}>
            Reîncepeți demo-ul
          </button>
        </footer>
      )}
    </>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8">{children}</main>;
}

/** Before the header exists (session still loading, or nobody signed in): the message sits in the middle of the screen. */
function Centered({ children }: { children: ReactNode }) {
  return <main className="flex min-h-dvh items-center justify-center px-4 py-8">{children}</main>;
}
