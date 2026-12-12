"use client";
/** Pieces of the public profile: stars, the review summary, the trust panel and the collaborations with their reviews. */
import Link from "next/link";
import type { ReactNode } from "react";
import { StateBadge, type Tone } from "../components/states";
import { Icon } from "../icons";
import { formatDate, formatLei, formatNumber } from "../format";
import { DELIVERABLE_LABELS, PLATFORM_LABELS } from "../onboarding/labels";
import { RoasBadge } from "../swipe/parts";
import { TRUST_RULE, type ProfileCollab, type ReviewSummary, type Stars, type Trust, type TrustLevel } from "./profile-data";

const decimal = (n: number) => n.toFixed(1).replace(".", ",");

export function ProfileSection({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function StarRow({ stars, label }: { stars: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-highlight" role="img" aria-label={label ?? `${stars} din 5 stele`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" className={i <= Math.round(stars - 0.001) ? "fill-current" : "text-border"} />
      ))}
    </span>
  );
}

/** "4,8 · 3 recenzii", or a calm line when there is nothing yet. */
export function RatingLine({ reviews }: { reviews: ReviewSummary }) {
  if (reviews.average === null) return <span className="text-sm text-muted-foreground">Fără recenzii încă</span>;
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <StarRow stars={reviews.average} label={`Nota ${decimal(reviews.average)} din 5`} />
      <span className="font-mono font-semibold tabular-nums">{decimal(reviews.average)}</span>
      <span className="text-muted-foreground">· {reviews.count === 1 ? "o recenzie" : `${reviews.count} recenzii`}</span>
    </span>
  );
}

/** Big average + one bar per star level (share of all reviews). */
export function ReviewBars({ reviews }: { reviews: ReviewSummary }) {
  if (reviews.average === null) return null;
  return (
    <div className="flex items-center gap-6">
      <div className="flex flex-col items-start gap-1">
        <span className="font-mono text-2xl font-semibold tabular-nums">{decimal(reviews.average)}</span>
        <StarRow stars={reviews.average} />
      </div>
      <ul className="flex flex-1 flex-col gap-1" aria-label="Note pe stele">
        {([5, 4, 3, 2, 1] as Stars[]).map((s) => (
          <li key={s} className="flex items-center gap-2 text-sm">
            <span className="w-4 font-mono tabular-nums text-muted-foreground">{s}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
              <span className="block h-full origin-left rounded-full bg-highlight" style={{ transform: `scaleX(${reviews.byStars[s] / reviews.count})` }} />
            </span>
            <span className="w-4 text-right font-mono tabular-nums text-muted-foreground">{reviews.byStars[s]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const TRUST: Record<TrustLevel, { tone: Tone; label: string; line: string }> = {
  proven: { tone: "success", label: "Încredere ridicată", line: "Cel puțin 3 colaborări încheiate și nota medie de minimum 4,5." },
  growing: { tone: "info", label: "Încredere în creștere", line: "Are colaborări încheiate; nivelul crește cu fiecare colaborare bine notată." },
  new: { tone: "neutral", label: "Nou pe Collably", line: "Încă nicio colaborare încheiată. Plata rămâne oricum la Collably până la livrare." },
};

export const TrustBadge = ({ level }: { level: TrustLevel }) => (
  <StateBadge tone={TRUST[level].tone} icon={level === "new" ? "info" : "check"}>{TRUST[level].label}</StateBadge>
);

export function TrustPanel({ trust }: { trust: Trust }) {
  return (
    <ProfileSection title="De ce puteți avea încredere" aside={<TrustBadge level={trust.level} />}>
      <p className="text-base text-muted-foreground">{TRUST[trust.level].line}</p>
      <ul className="flex flex-col gap-2">
        {trust.facts.map((f) => (
          <li key={f.text} className="flex items-start gap-2 text-base">
            <Icon name={f.source === "collably" ? "check" : "info"} size={20} className={f.source === "collably" ? "text-success-text" : "text-muted-foreground"} />
            <span className={f.source === "declared" ? "text-muted-foreground" : undefined}>
              {f.text}
              {f.source === "declared" && <span className="ml-2 rounded-full border border-border px-2 text-sm">declarat</span>}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">{TRUST_RULE}</p>
    </ProfileSection>
  );
}

function Partner({ collab }: { collab: ProfileCollab }) {
  if (!collab.partnerHref) return <span className="text-base font-medium">{collab.partnerName}</span>;
  return (
    <Link href={collab.partnerHref} className="text-base font-medium underline-offset-4 hover:text-primary-text hover:underline">
      {collab.partnerName}
    </Link>
  );
}

/** Each collaboration: with whom, what, money in against money paid, and what the other side wrote afterwards. */
export function CollabList({ collabs, empty }: { collabs: ProfileCollab[]; empty: string }) {
  if (collabs.length === 0) return <p className="text-base text-muted-foreground">{empty}</p>;
  return (
    <ul className="flex flex-col">
      {collabs.map((c) => (
        <li key={c.id} className="flex flex-col gap-2 border-b border-border py-4 first:pt-0 last:border-0 last:pb-0">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <span className="flex flex-col">
              <Partner collab={c} />
              <span className="text-sm text-muted-foreground">
                {DELIVERABLE_LABELS[c.deliverable]} · {PLATFORM_LABELS[c.platform]} · {formatDate(c.date)}
              </span>
            </span>
            <RoasBadge roas={c.roas} />
          </div>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="font-mono tabular-nums text-foreground">{formatLei(c.costLei)} → {formatLei(c.revenueLei)}</span>
            <span className="font-mono tabular-nums">{formatNumber(c.codeSales)} vânzări</span>
            <span className="font-mono tabular-nums">{formatNumber(c.views)} vizualizări</span>
          </p>
          {c.review && (
            <figure className="flex flex-col gap-1 rounded-md bg-muted px-4 py-3">
              <StarRow stars={c.review.stars} />
              <blockquote className="text-base">„{c.review.text}”</blockquote>
              <figcaption className="text-sm text-muted-foreground">{c.review.author}</figcaption>
            </figure>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-base">{children}</dd>
    </div>
  );
}
