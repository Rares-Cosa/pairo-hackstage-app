/**
 * What the landing shows as an example: the live demo brief (br-01) and its ranked matches, taken from the same
 * FICTIONAL demo data as the app's mock mode (src/ui/mock.ts → demo/seed.ts). Nothing here is a claim about real people.
 */
import { BUSINESS, CREATORS, MATCHES, SEED_BRIEFS } from "../mock";
import { NICHE_LABEL, PLATFORM_LABEL } from "../labels";
import { formatLei, formatNumber } from "../format";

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

/** The next four matches, for the line-up. */
export const LINE_UP: LandingProfile[] = creatorMatches
  .slice(0, 4)
  .map((match) => creatorProfile(match.creatorId, match.score))
  .filter((profile): profile is LandingProfile => profile !== null);
