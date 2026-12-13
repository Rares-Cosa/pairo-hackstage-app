"use client";
/** Pieces of the public profile: stars, the trust badge, plain numbers, review quotes and "De ce e sigur". */
import Link from "next/link";
import type { ReactNode } from "react";
import { StateBadge, type Tone } from "../components/states";
import { Icon } from "../icons";
import { DELIVERABLE_LABELS } from "../onboarding/labels";
import type { ProfileCollab, ReviewSummary, TrustLevel } from "./profile-data";

/** The app's card hover: a 4 px lift on the compositor (150 ms), none with reduced motion; the border lights up with the accent. */
export const LIFT = "transition-transform duration-150 ease-out motion-safe:hover:-translate-y-1";

const decimal = (n: number) => n.toFixed(1).replace(".", ",");
const formatMonth = (iso: string) => new Intl.DateTimeFormat("ro-RO", { month: "long", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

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

const TRUST: Record<TrustLevel, { tone: Tone; label: string }> = {
  proven: { tone: "success", label: "Încredere ridicată" },
  growing: { tone: "info", label: "Încredere în creștere" },
  new: { tone: "neutral", label: "Nou pe Pairo" },
};

export const TrustBadge = ({ level }: { level: TrustLevel }) => (
  <StateBadge tone={TRUST[level].tone} icon={level === "new" ? "info" : "check"}>{TRUST[level].label}</StateBadge>
);

/** One line of "De ce e sigur": a check when Pairo saw it, an info mark + "declarat" when the owner typed it in. */
export type SafeLine = { text: string; declared?: boolean };

export function SafeList({ lines }: { lines: SafeLine[] }) {
  return (
    <ProfileSection title="De ce e sigur">
      <ul className="flex flex-col gap-2">
        {lines.map((l) => (
          <li key={l.text} className="flex items-start gap-2 text-base">
            <Icon name={l.declared ? "info" : "check"} size={20} className={l.declared ? "text-muted-foreground" : "text-success-text"} />
            <span className={l.declared ? "text-muted-foreground" : undefined}>
              {l.text}
              {l.declared && <span className="ml-2 rounded-full border border-border px-2 text-sm">declarat</span>}
            </span>
          </li>
        ))}
      </ul>
    </ProfileSection>
  );
}

/** Three plain numbers side by side (stacked on the phone): the big value, then what it means in words. */
export function PlainStats({ items }: { items: { value: string; label: string; good?: boolean }[] }) {
  if (items.length === 0) return null;
  return (
    <section className="grid rounded-lg border border-border bg-card sm:grid-cols-3">
      {items.map((it) => (
        <div key={it.label} className="flex items-baseline gap-3 border-t border-border p-4 first:border-t-0 sm:flex-col sm:gap-1 sm:border-t-0 sm:border-l sm:p-6 sm:first:border-l-0">
          <span className={`whitespace-nowrap font-mono text-2xl font-semibold tabular-nums sm:text-3xl ${it.good ? "text-success-text" : ""}`}>{it.value}</span>
          <span className="text-base text-muted-foreground">{it.label}</span>
        </div>
      ))}
    </section>
  );
}

/** What the other side wrote after each collaboration, as quotes; the author links to their profile when there is one. */
export function ReviewQuotes({ title, collabs, empty }: { title: string; collabs: ProfileCollab[]; empty: string }) {
  const withReview = collabs.filter((c) => c.review);
  return (
    <ProfileSection title={title}>
      {withReview.length === 0 ? (
        <p className="text-base text-muted-foreground">{empty}</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {withReview.map((c) => (
            <li key={c.id}>
              <figure className={`flex h-full flex-col gap-2 rounded-md border border-transparent bg-muted p-4 hover:border-primary/40 ${LIFT}`}>
                <StarRow stars={c.review!.stars} />
                <blockquote className="text-base">„{c.review!.text}”</blockquote>
                <figcaption className="text-sm text-muted-foreground">
                  {c.partnerHref ? (
                    <Link href={c.partnerHref} className="underline-offset-4 hover:text-primary-text hover:underline">{c.partnerName}</Link>
                  ) : (
                    c.partnerName
                  )}{" "}
                  · {DELIVERABLE_LABELS[c.deliverable]}, {formatMonth(c.date)}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}
    </ProfileSection>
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
