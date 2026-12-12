"use client";
/** The left card of a public profile: picture, name, badges, rating, accounts and the one action that fits the viewer. */
import type { ReactNode } from "react";
import { Button, ButtonLink } from "../components/button";
import { Icon } from "../icons";
import { formatNumber, formatPercent } from "../format";
import { PLATFORM_LABELS } from "../onboarding/labels";
import { openChat } from "../swipe/chat";
import { Portrait, hasPortrait } from "../swipe/portrait";
import { RatingLine, TrustBadge } from "./profile-parts";
import type { ReviewSummary, TrustLevel } from "./profile-data";

export type Account = { platform: keyof typeof PLATFORM_LABELS; handle: string | null; followers?: number; engagementRate?: number };

type Props = {
  id: string;
  name: string;
  subtitle: string;
  bio: string;
  trust: TrustLevel;
  bestValue?: boolean;
  reviews: ReviewSummary;
  accounts: Account[];
  website: string | null;
  /** Shared chat key when the viewer is the other side of a possible collaboration; null hides the button. */
  chatKey: string | null;
  backHref: string;
  backLabel: string;
  children?: ReactNode;
};

/** Handles and sites are shown as text: demo handles end in `_demo`, demo sites use `.example`, nothing is fetched. */
function Accounts({ accounts, website }: { accounts: Account[]; website: string | null }) {
  if (accounts.length === 0 && !website) return null;
  return (
    <ul className="flex flex-col gap-2 border-t border-border pt-4">
      {accounts.map((a) => (
        <li key={a.platform} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
          <span className="flex flex-col">
            <span className="text-muted-foreground">{PLATFORM_LABELS[a.platform]}</span>
            {a.handle && <span className="font-mono">@{a.handle}</span>}
          </span>
          {a.followers !== undefined && (
            <span className="text-right font-mono tabular-nums">
              {formatNumber(a.followers)} <span className="text-muted-foreground">urmăritori</span>
              {a.engagementRate !== undefined && <span className="block text-muted-foreground">{formatPercent(a.engagementRate)} engagement</span>}
            </span>
          )}
        </li>
      ))}
      {website && (
        <li className="flex flex-col text-sm">
          <span className="text-muted-foreground">Site</span>
          <span className="truncate font-mono">{website.replace(/^https:\/\//, "")}</span>
        </li>
      )}
    </ul>
  );
}

export function ProfileIdentity({ id, name, subtitle, bio, trust, bestValue, reviews, accounts, website, chatKey, backHref, backLabel, children }: Props) {
  return (
    <aside className="flex flex-col gap-4 rounded-lg border border-border bg-card p-6 lg:sticky lg:top-24">
      {hasPortrait(id) && <Portrait id={id} name={name} className="aspect-[4/5] w-full rounded-md" />}
      <div className="flex items-center gap-4">
        {!hasPortrait(id) && <Portrait id={id} name={name} className="size-16 shrink-0 rounded-full" textClass="text-lg" />}
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-2xl font-semibold text-balance">{name}</h1>
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <Icon name="map-pin" /> {subtitle}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <TrustBadge level={trust} />
        {bestValue && <span className="inline-flex items-center rounded-full bg-primary/15 px-3 py-1 text-sm font-medium text-primary-text">Cel mai bun raport</span>}
      </div>
      <RatingLine reviews={reviews} />
      {bio && <p className="text-base">{bio}</p>}
      {children}
      <Accounts accounts={accounts} website={website} />
      <div className="flex flex-col gap-2 pt-2">
        {chatKey && (
          <Button onClick={() => openChat(chatKey)} className="w-full">
            <Icon name="send" /> Mesaj
          </Button>
        )}
        <ButtonLink href={backHref} variant="ghost" className="w-full">
          <Icon name="arrow-left" /> {backLabel}
        </ButtonLink>
      </div>
    </aside>
  );
}
