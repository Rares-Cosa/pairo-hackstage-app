import type { DatabaseSync } from "node:sqlite";
import { DELIVERABLES, Match, type Brief, type Suggestion } from "@contract/domain";
import { MatchResponse } from "@contract/api";
import { compareMatches } from "@contract/scoring";
import { notFound } from "../errors";
import { getBrief } from "../briefs/repo";
import { getBusiness } from "../profiles/businesses";
import { getEvent } from "../profiles/events";
import { personaAges } from "../insight/repo";
import { getStyle } from "../style/repo";
import { eligible, type BriefContext, type Relax } from "./filters";
import { loadParties, type Party } from "./parties";
import { scoreParty } from "./score";
import { DELIVERABLE_RO, PARTIES_RO, lei } from "./words";

const CLOSEST = 3;

/** The brief plus what the score needs about its owner: brand style, M3 personas (or the onboarding customer), event date. */
export function briefContext(db: DatabaseSync, brief: Brief): BriefContext {
  const event = getEvent(db, brief.businessId);
  const ages = personaAges(db, brief.businessId);
  const customer = getBusiness(db, brief.businessId)?.customer?.ageRange;
  return {
    brief,
    brandStyle: getStyle(db, "business", brief.businessId),
    personaAges: ages.length ? ages : customer ? [customer] : [],
    date: event?.date ?? null,
  };
}

function rank(parties: Party[], ctx: BriefContext, relax: Relax = {}): Match[] {
  const matches: Match[] = [];
  for (const party of parties) {
    const hit = eligible(party, ctx, relax);
    if (!hit) continue;
    const s = scoreParty(party, ctx, hit.deliverable, hit.price);
    matches.push(Match.parse({
      creatorId: party.id, partyRole: party.role, deliverable: hit.deliverable, score: s.score, reasons: s.reasons,
      price: hit.price, overBudget: hit.price > ctx.brief.budget.max, engagementRate: s.engagementRate,
      estimatedViews: s.estimatedViews, styleScore: s.styleScore, palette: party.style?.palette ?? [],
    }));
  }
  return matches.sort(compareMatches);
}

function relaxations(brief: Brief): { field: Suggestion["field"]; relax: Relax; text: string }[] {
  const options: { field: Suggestion["field"]; relax: Relax; text: string }[] = [];
  if (brief.location) {
    options.push({ field: brief.reach === "local" ? "reach" : "location", relax: { location: true }, text: `Căutați și în afara orașului ${brief.location.city}` });
  }
  options.push({ field: "platforms", relax: { platforms: true }, text: "Acceptați și alte platforme" });
  for (const d of DELIVERABLES.filter((x) => !brief.deliverables.includes(x))) {
    options.push({ field: "deliverables", relax: { deliverables: [d] }, text: `Cereți ${DELIVERABLE_RO[d]} în loc` });
  }
  return options;
}

/** Zero results: what to change ("Măriți bugetul la 400 lei → 3 creatori") and the closest parties. */
function whenEmpty(parties: Party[], ctx: BriefContext): Pick<MatchResponse, "closest" | "suggestions"> {
  const noun = PARTIES_RO[ctx.brief.seeking[0] ?? "creator"];
  const suggestions: Suggestion[] = [];
  let closest: Match[] = [];
  for (const option of relaxations(ctx.brief)) {
    const found = rank(parties, ctx, option.relax);
    if (found.length === 0) continue;
    if (closest.length === 0) closest = found.slice(0, CLOSEST);
    if (suggestions.some((s) => s.field === option.field)) continue;
    suggestions.push({ field: option.field, text: `${option.text} → ${found.length} ${noun}`, resultCount: found.length });
  }
  const prices = closest.map((m) => m.price).sort((a, b) => a - b);
  const needed = prices[prices.length - 1];
  if (needed !== undefined && needed > ctx.brief.budget.max) {
    suggestions.unshift({ field: "budget", text: `Măriți bugetul la ${lei(needed)} → ${prices.length} ${noun}`, resultCount: prices.length });
  }
  return { closest, suggestions: suggestions.slice(0, 3) };
}

/** POST /api/matches: instant ranked parties for a saved brief. Rules only, no AI: milliseconds. */
export function matchBrief(db: DatabaseSync, briefId: string, limit: number): MatchResponse {
  const brief = getBrief(db, briefId);
  if (!brief) throw notFound("brief-ul");
  const ctx = briefContext(db, brief);
  const parties = loadParties(db);
  const matches = rank(parties, ctx).slice(0, limit);
  if (matches.length) return MatchResponse.parse({ matches, closest: [], suggestions: [] });
  return MatchResponse.parse({ matches, ...whenEmpty(parties, ctx) });
}
