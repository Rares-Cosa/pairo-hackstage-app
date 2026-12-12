import { AGE_RANGES, type Deliverable } from "@contract/domain";
import { ARTIST_WEIGHTS, CREATOR_WEIGHTS, EVENT_WEIGHTS, VIDEOGRAPHER_WEIGHTS, weightedScore } from "@contract/scoring";
import type { ArtistProfile } from "@contract/artist";
import { BRAND_ENGAGEMENT_RO, estimateViews } from "../market";
import { styleFit } from "../style/fit";
import { reachesCity, type BriefContext } from "./filters";
import type { Party } from "./parties";
import { NICHE_RO, PLATFORM_RO, lei, percent } from "./words";

export type Scored = { score: number; reasons: string[]; engagementRate: number | null; estimatedViews: number | null; styleScore: number | null };

/** Engagement at which a creator gets full points (top onboarding band, "comunitate excepțională"). */
const TOP_ENGAGEMENT = 0.08;
/** Followers / expected audience at which artists and events get full audience points. */
const FULL_AUDIENCE = { artist: 20_000, event: 500 };

const ratingPart = (p: Party) => (p.rating?.average != null ? (p.rating.average - 1) / 4 : undefined);
const pricePart = (price: number, budgetMax: number) => (price <= budgetMax ? 1 : Math.max(0, 1 - (price - budgetMax) / budgetMax));
const ratingReason = (p: Party) =>
  p.rating?.average != null ? `Rating ${p.rating.average.toString().replace(".", ",")} din ${p.rating.count} colaborări` : null;

function locationPart(p: Party, ctx: BriefContext): { part?: number; reason: string | null } {
  const city = ctx.brief.location?.city;
  if (!city) return { reason: null };
  const r = reachesCity(p, city);
  if (r.via === "same") return { part: 1, reason: `Este din ${city}` };
  if (r.via === "audience") return { part: 0.7, reason: `Are audiența în ${city}` };
  if (r.via === "travel" && r.km !== null && p.travelRadiusKm) {
    return { part: 1 - (r.km / p.travelRadiusKm) * 0.5, reason: `La ${r.km} km, se deplasează până la ${p.travelRadiusKm} km` };
  }
  return { part: 0, reason: null };
}

function audiencePart(p: Party, ctx: BriefContext): number | undefined {
  if (!p.audienceAge || ctx.personaAges.length === 0) return undefined;
  const idx = AGE_RANGES.indexOf(p.audienceAge);
  const gap = Math.min(...ctx.personaAges.map((a) => Math.abs(AGE_RANGES.indexOf(a) - idx)));
  return gap === 0 ? 1 : gap === 1 ? 0.5 : 0;
}

function scoreCreator(p: Party, ctx: BriefContext, deliverable: Deliverable): Scored {
  const { brief } = ctx;
  const shared = p.platforms.filter((pl) => brief.platforms.includes(pl.platform));
  const best = shared.reduce((b, pl) => ((pl.engagementRate ?? 0) > (b?.engagementRate ?? -1) ? pl : b), shared[0]);
  const rate = best?.engagementRate ?? 0;
  const followers = Math.max(0, ...shared.map((pl) => pl.followers));
  const nicheIdx = p.niches.indexOf(brief.niche);
  const location = locationPart(p, ctx);
  const fit = styleFit(ctx.brandStyle, p.style);
  const audience = audiencePart(p, ctx);
  const score = weightedScore(
    {
      engagement: Math.min(1, rate / TOP_ENGAGEMENT), niche: nicheIdx === 0 ? 1 : nicheIdx > 0 ? 0.8 : 0, location: location.part,
      style: fit ? fit.score / 100 : undefined, audience, rating: ratingPart(p), platform: shared.length / brief.platforms.length,
    },
    CREATOR_WEIGHTS,
  );
  const times = Math.floor(rate / BRAND_ENGAGEMENT_RO);
  const reasons = [
    `Engagement ${percent(rate)} pe ${best ? PLATFORM_RO[best.platform] : "rețele"}${times >= 2 ? `, de ${times}× media brandurilor din România` : ""}`,
    nicheIdx >= 0 ? `Creează conținut de ${NICHE_RO[brief.niche]}` : null,
    location.reason,
    fit && fit.score >= 70 ? `Potrivire de stil ${fit.score}%` : null,
    audience === 1 && p.audienceAge ? `Audiența are ${p.audienceAge} ani, ca clienții dumneavoastră` : null,
  ];
  return { score, reasons: compact(reasons), engagementRate: rate, estimatedViews: estimateViews(followers, deliverable), styleScore: fit?.score ?? null };
}

function scoreVideographer(p: Party, ctx: BriefContext, price: number): Scored {
  const location = locationPart(p, ctx);
  const nicheFit = p.niches.includes(ctx.brief.niche);
  const specialty = nicheFit ? 1 : p.specialties.some((s) => s === "product" || s === "ad-clips") ? 0.6 : 0.3;
  const score = weightedScore(
    { location: location.part, specialty, price: pricePart(price, ctx.brief.budget.max), rating: ratingPart(p) },
    VIDEOGRAPHER_WEIGHTS,
  );
  const reasons = [location.reason, nicheFit ? `Filmează des pentru ${NICHE_RO[ctx.brief.niche]}` : null, ratingReason(p), `Jumătate de zi de filmare de la ${lei(price)}`];
  return { score, reasons: compact(reasons), engagementRate: null, estimatedViews: null, styleScore: null };
}

const NICHE_GENRES: Partial<Record<string, ArtistProfile["genres"]>> = {
  "sneakers-streetwear": ["hip-hop", "house", "electronic"],
  fashion: ["house", "pop", "electronic"],
  fitness: ["electronic", "house", "hip-hop"],
  "food-drinks": ["jazz", "pop", "folk"],
  gaming: ["electronic", "hip-hop"],
  "local-life": ["folk", "pop", "rock"],
};

function scoreArtist(p: Party, ctx: BriefContext, price: number): Scored {
  const location = locationPart(p, ctx);
  const liked = NICHE_GENRES[ctx.brief.niche] ?? ["pop"];
  const genres = p.genres.filter((g) => liked.includes(g));
  const free = ctx.date ? !p.bookedDates.includes(ctx.date) : undefined;
  const followers = Math.max(0, ...p.platforms.map((pl) => pl.followers));
  const score = weightedScore(
    {
      location: location.part, genre: ctx.brief.niche === "music" ? 1 : genres.length ? 1 : 0.2,
      availability: free === undefined ? undefined : free ? 1 : 0, price: pricePart(price, ctx.brief.budget.max),
      rating: ratingPart(p), audience: followers ? Math.min(1, followers / FULL_AUDIENCE.artist) : undefined,
    },
    ARTIST_WEIGHTS,
  );
  const reasons = [
    genres.length ? `Mixează ${genres.join(" și ")}, potrivit pentru ${NICHE_RO[ctx.brief.niche]}` : null,
    free === true && ctx.date ? `Liber pe ${ctx.date.split("-").reverse().join(".")}` : null,
    location.reason, ratingReason(p),
  ];
  return { score, reasons: compact(reasons), engagementRate: null, estimatedViews: null, styleScore: null };
}

function scoreEvent(p: Party, ctx: BriefContext, price: number): Scored {
  const location = locationPart(p, ctx);
  const nicheFit = p.niches.includes(ctx.brief.niche);
  const score = weightedScore(
    {
      audience: p.expectedAudience ? Math.min(1, p.expectedAudience / FULL_AUDIENCE.event) : undefined, location: location.part,
      niche: nicheFit ? 1 : 0, price: pricePart(price, ctx.brief.budget.max), rating: ratingPart(p),
    },
    EVENT_WEIGHTS,
  );
  const reasons = [
    p.expectedAudience ? `${p.expectedAudience} participanți așteptați` : null,
    nicheFit ? `Public de ${NICHE_RO[ctx.brief.niche]}` : null,
    `Pachet de sponsorizare de la ${lei(price)}`,
  ];
  return { score, reasons: compact(reasons), engagementRate: null, estimatedViews: null, styleScore: null };
}

function compact(reasons: (string | null)[]): string[] {
  const kept = reasons.filter((r): r is string => !!r).slice(0, 3);
  return kept.length ? kept : ["Oferă ce căutați"];
}

/** Score 0–100 + 2–3 concrete Romanian reasons, by the party's own weights (contract/scoring.ts). */
export function scoreParty(p: Party, ctx: BriefContext, deliverable: Deliverable, price: number): Scored {
  if (p.role === "creator") return scoreCreator(p, ctx, deliverable);
  if (p.role === "videographer") return scoreVideographer(p, ctx, price);
  if (p.role === "artist") return scoreArtist(p, ctx, price);
  return scoreEvent(p, ctx, price);
}
