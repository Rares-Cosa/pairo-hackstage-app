"use client";
/**
 * M3 "Analiza afacerii" on the business's own profile: what its customers like, what holds them back and who they are.
 * Only the business sees it (its weak points are not public). FICTIONAL reviews, analysed once (contract/insight.ts).
 */
import type { BusinessInsight, Persona } from "@contract/insight";
import { ButtonLink } from "../components/button";
import { Icon } from "../icons";
import { AGE_LABELS, NICHE_LABELS } from "../onboarding/labels";
import { LIFT, ProfileSection } from "./profile-parts";

function Lines({ title, lines, good }: { title: string; lines: string[]; good: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-base font-semibold">{title}</h3>
      <ul className="flex flex-col gap-2">
        {lines.map((l) => (
          <li key={l} className="flex items-start gap-2 text-base">
            <Icon name={good ? "check" : "circle-alert"} size={20} className={good ? "text-success-text" : "text-warning-text"} />
            <span>{l}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PersonaCard({ persona }: { persona: Persona }) {
  return (
    <li className={`flex flex-col gap-2 rounded-md border border-border bg-muted p-4 hover:border-primary/40 ${LIFT}`}>
      <span className="text-base font-semibold">{persona.name}</span>
      <span className="text-sm text-muted-foreground">{AGE_LABELS[persona.ageRange]} ani · {persona.city}</span>
      <p className="text-base"><span className="text-muted-foreground">Îl convinge:</span> {persona.convincedBy.join(", ")}</p>
      <p className="text-base"><span className="text-muted-foreground">Îl oprește:</span> {persona.blockers.join(", ")}</p>
    </li>
  );
}

export function OwnerInsight({ insight, reviews }: { insight: BusinessInsight; reviews: number }) {
  const r = insight.recommendation;
  return (
    <ProfileSection
      title="Ce spun clienții voștri"
      aside={<span className="inline-flex items-center gap-1 text-sm text-muted-foreground"><Icon name="lock" /> Doar voi vedeți</span>}
    >
      <p className="text-base">{insight.summary}</p>
      <div className="grid gap-6 md:grid-cols-2">
        <Lines title="Ce le place" lines={insight.strengths} good />
        <Lines title="Ce îi oprește" lines={insight.weaknesses} good={false} />
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-base font-semibold">Clienții voștri tipici</h3>
        <ul className="grid gap-4 md:grid-cols-2">{insight.personas.map((p) => <PersonaCard key={p.name} persona={p} />)}</ul>
      </div>
      <div className="flex flex-col gap-4 rounded-md bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-base">
          Căutați creatori din {r.niches.map((n) => NICHE_LABELS[n].toLowerCase()).join(", ")}, cu public {r.audience}.
        </p>
        <ButtonLink href="/creatori" variant="secondary">Vezi creatorii potriviți</ButtonLink>
      </div>
      <p className="text-sm text-muted-foreground">
        Din {reviews} recenzii ale clienților magazinului (date fictive), analizate o dată. Prezența online: {insight.onlinePresenceScore} din 100, calculată din site, rețele și cât de des postați.
      </p>
    </ProfileSection>
  );
}
