"use client";
import { useState } from "react";
import type { Match } from "@contract/domain";
import { api, type PartyProfile } from "../api-client";
import { formatLei, formatNumber, formatPercent } from "../format";
import { Icon } from "../icons";
import { DELIVERABLE_LABEL, PARTY_LABEL } from "../labels";
import { Avatar, StateBadge } from "../components/states";
import { useAsync } from "../use-async";
import { CampaignIdeas } from "./campaign-ideas";

function followersOf(profile: PartyProfile): number | null {
  if (profile.role === "videographer") return null;
  const counts = profile.platforms.map((p) => p.followers);
  return counts.length > 0 ? counts.reduce((a, b) => a + b, 0) : null;
}

/** One ranked party: everything a business needs without a click, plus M1 ideas and the campaign checkbox. */
export function MatchCard({
  match,
  briefId,
  businessId,
  selected,
  onToggle,
}: {
  match: Match;
  briefId: string;
  businessId: string;
  selected?: boolean;
  onToggle?: () => void;
}) {
  const role = match.partyRole === "event" ? "creator" : match.partyRole;
  const profile = useAsync(`party-${match.creatorId}`, () => api.party(match.creatorId, role));
  const fit = useAsync(`fit-${match.creatorId}`, () => api.styleFit(businessId, match.creatorId));
  const [ideasOpen, setIdeasOpen] = useState(false);
  const name = profile.state.status === "ready" ? profile.state.data.displayName : "Se încarcă…";
  const followers = profile.state.status === "ready" ? followersOf(profile.state.data) : null;
  const city = profile.state.status === "ready" ? profile.state.data.location.city : "";

  return (
    <article className={`flex flex-col gap-4 rounded-lg border bg-card p-6 ${selected ? "border-primary" : "border-border"}`}>
      <div className="flex flex-wrap items-start gap-4">
        <Avatar name={name} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold">{name}</h3>
            {match.partyRole !== "creator" && <StateBadge tone="neutral" icon={match.partyRole === "artist" ? "music" : "video"}>{PARTY_LABEL[match.partyRole]}</StateBadge>}
          </div>
          <p className="text-base text-muted-foreground">
            {[city, followers !== null ? `${formatNumber(followers)} urmăritori` : null, DELIVERABLE_LABEL[match.deliverable]].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-col items-end">
          <span className="font-mono text-2xl font-bold tabular-nums">{match.score}</span>
          <span className="text-sm text-muted-foreground">potrivire</span>
        </div>
      </div>

      <ul className="flex flex-col gap-1">
        {match.reasons.slice(0, 2).map((reason) => (
          <li key={reason} className="flex items-start gap-2 text-base">
            <span className="pt-1 text-success-text">
              <Icon name="check" />
            </span>
            {reason}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-4 text-base">
        <span className="flex items-center gap-2">
          <span className="font-mono text-lg font-semibold tabular-nums">{formatLei(match.price)}</span>
          {match.overBudget && <StateBadge tone="warning">Peste buget</StateBadge>}
        </span>
        {match.styleScore !== null && (
          <span className="flex items-center gap-2">
            Potrivire de stil <span className="font-mono font-semibold tabular-nums">{match.styleScore} %</span>
            <span className="flex gap-1" aria-hidden="true">
              {match.palette.map((hex) => (
                <span key={hex} className="size-3 rounded-full border border-border" style={{ backgroundColor: hex }} />
              ))}
            </span>
          </span>
        )}
        {match.estimatedViews !== null && (
          <span className="flex items-center gap-1 text-muted-foreground">
            <Icon name="eye" /> ~<span className="font-mono tabular-nums text-foreground">{formatNumber(match.estimatedViews)}</span> vizualizări
          </span>
        )}
        {match.engagementRate !== null && (
          <span className="text-muted-foreground">
            Engagement <span className="font-mono tabular-nums text-foreground">{formatPercent(match.engagementRate)}</span>
          </span>
        )}
      </div>

      {fit.state.status === "ready" && (
        <p className="text-sm text-muted-foreground">
          Stil: {fit.state.data.fit.reasons.join("; ")}.
          {fit.state.data.fit.risk && <span className="text-warning-text"> Risc: {fit.state.data.fit.risk}.</span>}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {onToggle && (
          <button
            type="button"
            aria-pressed={selected}
            onClick={onToggle}
            className={`inline-flex h-11 items-center gap-2 rounded-md border px-4 text-base font-medium transition-transform duration-150 active:scale-98 ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"}`}
          >
            <Icon name={selected ? "check" : "plus"} /> {selected ? "În campanie" : "Adăugați în campanie"}
          </button>
        )}
        {match.partyRole !== "artist" && (
          <button type="button" aria-expanded={ideasOpen} onClick={() => setIdeasOpen(!ideasOpen)} className="inline-flex h-11 items-center gap-2 rounded-md px-4 text-base font-medium text-primary-text hover:bg-muted">
            <Icon name="lightbulb" /> Ce campanii puteți face
            <Icon name="chevron-down" className={`transition-transform duration-150 ${ideasOpen ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>
      {ideasOpen && <CampaignIdeas briefId={briefId} creatorId={match.creatorId} />}
    </article>
  );
}
