/**
 * Answers → the `POST /api/profiles` body (contract/api.ts → CreateProfileRequest), checked with the contract's schema
 * before it leaves the browser. Also the category shown on the end screen (contract/onboarding.ts).
 */
import { CreateProfileRequest } from "@contract/api";
import type { Role } from "@contract/domain";
import { BUDGET_BANDS, creatorTier, engagementBand, engagementRateFrom } from "@contract/onboarding";
import { parseHandle } from "@contract/profile";
import { ARTIST_DELIVERABLES, CREATOR_DELIVERABLES, cleanSocials, cleanWebsite, mainFollowers, type Answers } from "./flow";
import { BUDGET_LABELS, GENDER_CHOICES, NICHE_LABELS, REACH_LABELS, TIER_LABELS } from "./labels";
import { guessNiche } from "./niche-guess";

const RO = (city: string) => ({ city: city.trim(), country: "RO" });

/** "ana.pop@exemplu.ro" → "Ana Pop" (display name is not asked: it comes from the email). */
export function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const words = local.split(/[._-]+/).filter(Boolean);
  const name = words.map((w) => w.charAt(0).toLocaleUpperCase("ro-RO") + w.slice(1)).join(" ");
  return name.slice(0, 60) || "Creator";
}

export const engagementRate = (a: Answers) => engagementRateFrom(a.interactions ?? 0, mainFollowers(a));

const pricesOf = (a: Answers, list: typeof CREATOR_DELIVERABLES) =>
  list.flatMap((d) => {
    const price = a.prices[d] ?? 0;
    return price > 0 ? [{ deliverable: d, priceFrom: Math.round(price) }] : [];
  });

function audienceOf(a: Answers) {
  if (!a.ageRange || !a.gender) return undefined;
  const share = GENDER_CHOICES.find((g) => g.id === a.gender)?.share ?? 0.5;
  return { ageRange: a.ageRange, womenShare: share, topCities: a.topCities.slice(0, 3) };
}

function bodyFor(role: Role, a: Answers): unknown {
  const displayName = nameFromEmail(a.email);
  switch (role) {
    case "creator": {
      const rate = engagementRate(a);
      return {
        role,
        displayName,
        location: RO(a.city),
        platforms: a.platforms.map((p) => ({ platform: p.platform, handle: parseHandle(p.platform, p.handle) ?? undefined, followers: p.followers, engagementRate: rate })),
        niches: a.niches,
        bio: a.bio,
        deliverables: pricesOf(a, CREATOR_DELIVERABLES),
        audience: audienceOf(a),
        collabTerms: a.collabTerms,
      };
    }
    case "business": {
      const band = BUDGET_BANDS.find((b) => b.id === a.budgetBand);
      return {
        role,
        name: a.companyName.trim(),
        bio: a.bio.trim(),
        industry: a.industryOther ? guessNiche(a.industryText) : a.industry,
        industryText: a.industryOther ? a.industryText : "",
        offerings: a.offerings,
        website: cleanWebsite(a.website) || undefined,
        socials: cleanSocials(a),
        successMetric: a.successMetric ?? undefined,
        customer: a.ageRange && a.gender ? { ageRange: a.ageRange, womenShare: GENDER_CHOICES.find((g) => g.id === a.gender)?.share ?? 0.5 } : undefined,
        reach: a.reach,
        location: RO(a.city),
        goals: a.goals,
        budget: band ? { min: band.min, max: band.max } : undefined,
      };
    }
    case "videographer":
      return {
        role,
        displayName,
        location: RO(a.city),
        travelRadiusKm: a.travelRadiusKm,
        specialties: a.specialties,
        equipment: a.equipment,
        prices: a.videoPrices,
        deliveryDays: a.deliveryDays,
      };
    case "artist":
      return {
        role,
        displayName,
        kind: a.artistKind,
        genres: a.genres,
        location: RO(a.city),
        travelRadiusKm: a.travelRadiusKm,
        deliverables: pricesOf(a, ARTIST_DELIVERABLES),
        platforms: a.platforms.map((p) => ({ platform: p.platform, handle: parseHandle(p.platform, p.handle) ?? undefined, followers: p.followers })),
      };
    case "event":
      return {
        role,
        name: a.eventName.trim(),
        kind: a.eventKind,
        date: a.eventDate,
        location: RO(a.city),
        expectedAudience: a.expectedAudience,
        niches: a.niches,
        seeking: a.seeking,
      };
  }
}

/** The validated body, or the first problem in words (should not happen: every screen checks its own field). */
export function buildProfile(role: Role, a: Answers) {
  const parsed = CreateProfileRequest.safeParse(bodyFor(role, a));
  if (parsed.success) return { ok: true as const, body: parsed.data };
  const issue = parsed.error.issues[0];
  // profileInputIssues messages are already Romanian sentences; schema messages get the field path.
  const custom = issue?.code === "custom" ? issue.message : null;
  return { ok: false as const, error: custom ?? `Lipsește un răspuns (${issue?.path.join(".") ?? "profil"}).` };
}

export type Category = { title: string; facts: string[] };

/** What the end screen says about the person: computed, never asked. */
export function categoryOf(role: Role, a: Answers): Category {
  const niche = a.niches[0] ?? a.industry;
  const ownWords = role === "business" && a.industryOther ? a.industryText.trim() : "";
  const nicheLabel = ownWords || (niche ? NICHE_LABELS[niche] : null);
  const city = a.city.trim();
  if (role === "creator") {
    const followers = mainFollowers(a);
    const rate = engagementRate(a);
    return {
      title: TIER_LABELS[creatorTier(followers)] ?? "Creator",
      facts: [engagementBand(rate).label, nicheLabel, city].filter((x): x is string => Boolean(x)),
    };
  }
  if (role === "business") {
    const reach = a.reach ? REACH_LABELS[a.reach].title : null;
    const budget = a.budgetBand ? BUDGET_LABELS[a.budgetBand] : null;
    return {
      title: a.companyName.trim() || "Firma ta",
      facts: [reach && `firmă ${reach.toLocaleLowerCase("ro-RO")}`, nicheLabel, city, budget && `buget ${budget}`].filter(
        (x): x is string => Boolean(x),
      ),
    };
  }
  const titles: Record<Exclude<Role, "creator" | "business">, string> = {
    videographer: "Videograf",
    artist: "Artist",
    event: a.eventName.trim() || "Evenimentul tău",
  };
  const radius = a.travelRadiusKm !== null ? `până la ${a.travelRadiusKm} km` : null;
  return { title: titles[role], facts: [nicheLabel, city, radius].filter((x): x is string => Boolean(x)) };
}
