/**
 * What the landing shows as an example: the live demo brief (br-01) and its ranked matches, taken from the same
 * FICTIONAL demo data as the app's mock mode (src/ui/mock.ts → demo/seed.ts). Nothing here is a claim about real people.
 */
import { ARTISTS, BUSINESS, CREATORS, MATCHES, SEED_BRIEFS } from "../mock";
import { NICHE_LABEL, PLATFORM_LABEL } from "../labels";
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

export type ShowcaseProfile = { id: string; name: string; role: string; detail: string; clip: string };

/**
 * The line-up on the landing: four FICTIONAL profiles from the demo seed, picked to fit the four Pexels clips
 * (a singer, a DJ, a gamer, a cook). DJ Albastru is the artist of the live demo brief.
 */
const SHOWCASE_PICKS = [
  { id: "ar-03", clip: "/landing/lineup/clip-1" },
  { id: "ar-01", clip: "/landing/lineup/clip-2" },
  { id: "cr-19", clip: "/landing/lineup/clip-3" },
  { id: "cr-04", clip: "/landing/lineup/clip-4" },
];

function showcaseProfile(id: string, clip: string): ShowcaseProfile | null {
  const artist = ARTISTS.find((item) => item.id === id);
  if (artist) {
    const top = [...artist.platforms].sort((a, b) => b.followers - a.followers)[0];
    const detail = [ARTIST_KIND_LABELS[artist.kind], artist.genres.map((genre) => GENRE_LABELS[genre]).join(", "), top ? `${PLATFORM_LABEL[top.platform]} ${formatNumber(top.followers)}` : null]
      .filter(Boolean)
      .join(" · ");
    return { id, name: artist.displayName, role: "Artist", detail, clip };
  }
  const creator = creatorProfile(id, 0);
  return creator ? { id, name: creator.name, role: "Creator", detail: creator.detail, clip } : null;
}

export const SHOWCASE: ShowcaseProfile[] = SHOWCASE_PICKS.map((pick) => showcaseProfile(pick.id, pick.clip)).filter(
  (profile): profile is ShowcaseProfile => profile !== null,
);
