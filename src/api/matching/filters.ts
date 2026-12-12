import type { AgeRange, Brief, Deliverable } from "@contract/domain";
import type { StyleProfile } from "@contract/style";
import { distanceKm, sameCity } from "../geo";
import type { Party } from "./parties";

/** Everything about the brief that the filters and the score need. */
export type BriefContext = {
  brief: Brief;
  brandStyle: StyleProfile | undefined;
  /** Age ranges of the business's M3 personas; empty when there is no insight. */
  personaAges: AgeRange[];
  /** The event date when the brief belongs to an event (artist availability); null otherwise. */
  date: string | null;
};

/** Which hard filters to drop: used to find the closest parties and the "what to change" suggestions. */
export type Relax = { location?: boolean; platforms?: boolean; deliverables?: Deliverable[] };

/** Does this party reach the brief's city? Creators: own city or audience city; travelling roles: within radius. */
export function reachesCity(party: Party, city: string): { ok: boolean; via: "same" | "audience" | "travel" | null; km: number | null } {
  if (sameCity(party.city, city)) return { ok: true, via: "same", km: 0 };
  if (party.role === "creator") {
    const viaAudience = party.topCities.some((c) => sameCity(c, city));
    return { ok: viaAudience, via: viaAudience ? "audience" : null, km: null };
  }
  const km = distanceKm(party.city, city);
  const ok = party.travelRadiusKm !== null && km !== null && km <= party.travelRadiusKm;
  return { ok, via: ok ? "travel" : null, km };
}

function needsPresence(party: Party, brief: Brief, deliverable: Deliverable): boolean {
  if (party.role === "artist") return true;
  if (party.role === "videographer") return deliverable === "video-shoot";
  return brief.reach === "local";
}

/** Hard filters. Returns the deliverable this party is matched on (first of the brief's it offers) and its price. */
export function eligible(party: Party, ctx: BriefContext, relax: Relax = {}): { deliverable: Deliverable; price: number } | null {
  const { brief } = ctx;
  if (!brief.seeking.includes(party.role)) return null;
  const wanted = relax.deliverables ?? brief.deliverables;
  const deliverable = wanted.find((d) => party.prices[d] !== undefined);
  if (!deliverable) return null;
  if (party.role === "creator" && !relax.platforms && !party.platforms.some((p) => brief.platforms.includes(p.platform))) return null;
  const city = brief.location?.city;
  if (city && !relax.location && needsPresence(party, brief, deliverable) && !reachesCity(party, city).ok) return null;
  return { deliverable, price: party.prices[deliverable] ?? 0 };
}
