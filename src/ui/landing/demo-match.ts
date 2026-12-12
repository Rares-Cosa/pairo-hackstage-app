/**
 * What the landing shows as an example: the live demo brief (br-01) and its ranked matches, taken from the same
 * FICTIONAL demo data as the app's mock mode (src/ui/mock.ts → demo/seed.ts). Nothing here is a claim about real people.
 */
import { ARTISTS, BUSINESS, CREATORS, MATCHES, SEED_BRIEFS } from "../mock";
import { NICHE_LABEL, PLATFORM_LABEL } from "../labels";
import type { Niche, Platform } from "@contract/domain";
import { formatLei, formatNumber } from "../format";
import { ARTIST_KIND_LABELS, GENRE_LABELS } from "../onboarding/labels";

export type LandingProfile = { id: string; name: string; initials: string; detail: string; score: number };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

function creatorProfile(creatorId: string, score: number): LandingProfile | null {
  const creator = CREATORS.find((item) => item.id === creatorId);
  if (!creator) return null;
  const top = [...creator.platforms].sort((a, b) => b.followers - a.followers)[0];
  const niche = creator.niches[0];
  const detail = [niche ? NICHE_LABEL[niche] : null, top ? `${PLATFORM_LABEL[top.platform]} ${formatNumber(top.followers)}` : null]
    .filter(Boolean)
    .join(" · ");
  return { id: creator.id, name: creator.displayName, initials: initials(creator.displayName), detail, score };
}

const creatorMatches = MATCHES.filter((match) => (match.partyRole ?? "creator") === "creator" && !match.overBudget);
const brief = SEED_BRIEFS[0];

/** The first match of the demo brief, for the hero card. */
export const HERO = (() => {
  const match = creatorMatches[0];
  const creator = match ? creatorProfile(match.creatorId, match.score) : null;
  if (!match || !creator) throw new Error("demo seed is missing the first match of br-01");
  return {
    creator,
    brand: { name: BUSINESS.name, initials: initials(BUSINESS.name), detail: brief ? `Lansare · ${formatLei(brief.budget.max)}` : "Lansare" },
    score: match.score,
    reasons: match.reasons.slice(0, 3),
    price: formatLei(match.price),
    idea: brief?.idea ?? "",
  };
})();

export type ShowcaseProfile = { id: string; name: string; role: string; kind: string; reach: string; clip: string };

/**
 * The line-up on the landing: four FICTIONAL profiles from the demo seed, picked to fit the four Pexels clips
 * (a singer, a DJ, a gamer, a cook). `name` renames a profile on the landing only; `niche` picks the niche shown.
 */
const SHOWCASE_PICKS: { id: string; clip: string; name?: string; niche?: Niche }[] = [
  { id: "ar-03", clip: "/landing/lineup/clip-1" },
  { id: "ar-01", clip: "/landing/lineup/clip-2", name: "DJ Kosmo" },
  { id: "cr-19", clip: "/landing/lineup/clip-3", niche: "gaming" },
  { id: "cr-04", clip: "/landing/lineup/clip-4", niche: "food-drinks" },
];

type Presence = { platform: Platform; followers: number };
const topReach = (platforms: Presence[]) => {
  const top = [...platforms].sort((a, b) => b.followers - a.followers)[0];
  return top ? `${PLATFORM_LABEL[top.platform]} ${formatNumber(top.followers)}` : "";
};

function showcaseProfile({ id, clip, name, niche }: (typeof SHOWCASE_PICKS)[number]): ShowcaseProfile | null {
  const artist = ARTISTS.find((item) => item.id === id);
  if (artist) {
    const genres = artist.genres.map((genre) => GENRE_LABELS[genre]).join(", ");
    return { id, name: name ?? artist.displayName, role: "Artist", kind: `${ARTIST_KIND_LABELS[artist.kind]} · ${genres}`, reach: topReach(artist.platforms), clip };
  }
  const creator = CREATORS.find((item) => item.id === id);
  if (!creator) return null;
  const shown = niche && creator.niches.includes(niche) ? niche : creator.niches[0];
  return { id, name: name ?? creator.displayName, role: "Creator", kind: shown ? NICHE_LABEL[shown] : "", reach: topReach(creator.platforms), clip };
}

export const SHOWCASE: ShowcaseProfile[] = SHOWCASE_PICKS.map(showcaseProfile).filter((profile): profile is ShowcaseProfile => profile !== null);
