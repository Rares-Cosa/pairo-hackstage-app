/**
 * The full list under the home dashboard: every creator (for a business) or every business (for a creator),
 * not only the recommended ones. FICTIONAL seed (demo/seed.ts); read-only, no ranking by AI.
 */
import type { Niche } from "@contract/domain";
import { BUSINESSES } from "../../../demo/seed";
import { formatLei, formatNumber, formatPercent } from "../format";
import { GOAL_LABEL, NICHE_LABEL, PLATFORM_LABEL, REACH_LABEL } from "../labels";
import { CREATORS } from "../mock";
import { fold } from "../onboarding/cities";
import { creatorRows as swipeCreatorRows } from "../swipe/logic";

export type DirectoryRow = {
  id: string;
  name: string;
  city: string;
  niches: Niche[];
  /** Two short facts under the name, already formatted. */
  facts: string[];
  /** The number the list is sorted by (engagement for creators, budget for businesses). */
  sortKey: number;
  /** Folded text the search box matches against. */
  haystack: string;
};

/** Same creators and order as /creatori (a9's `creatorRows`: proven first, then return per leu), as compact rows. */
export function creatorRows(): DirectoryRow[] {
  return swipeCreatorRows("roas", undefined, true).flatMap((row) => {
    const c = CREATORS.find((x) => x.id === row.id);
    if (!c) return [];
    const best = [...c.platforms].sort((a, b) => b.engagementRate - a.engagementRate)[0];
    const reel = c.deliverables.find((d) => d.deliverable === "reel-short-video") ?? c.deliverables[0];
    const facts = [
      best ? `${PLATFORM_LABEL[best.platform]}: ${formatNumber(best.followers)} urmăritori, engagement ${formatPercent(best.engagementRate)}` : "Fără platforme",
      reel ? `De la ${formatLei(reel.priceFrom)}` : "Preț la cerere",
    ];
    return [{ id: c.id, name: c.displayName, city: c.location.city, niches: c.niches, facts, sortKey: best?.engagementRate ?? 0, haystack: fold([c.displayName, c.location.city, ...c.niches.map((n) => NICHE_LABEL[n])].join(" ")) }];
  });
}

export function businessRows(): DirectoryRow[] {
  return BUSINESSES.map((b) => ({
    id: b.id,
    name: b.name,
    city: b.location.city,
    niches: [b.industry],
    facts: [`${REACH_LABEL[b.reach]} · ${b.goals.map((g) => GOAL_LABEL[g]).join(", ")}`, `Buget ${formatLei(b.budget.min)}–${formatLei(b.budget.max)}`],
    sortKey: b.budget.max,
    haystack: fold([b.name, b.location.city, NICHE_LABEL[b.industry]].join(" ")),
  })).sort((a, b) => b.sortKey - a.sortKey);
}

export type DirectoryFilter = { text: string; niche: Niche | ""; city: string };

export function filterRows(rows: DirectoryRow[], f: DirectoryFilter): DirectoryRow[] {
  const q = fold(f.text.trim());
  return rows.filter((r) => (!q || r.haystack.includes(q)) && (!f.niche || r.niches.includes(f.niche)) && (!f.city || r.city === f.city));
}

/** The cities and niches present in the rows, for the two filters. */
export function filterOptions(rows: DirectoryRow[]) {
  const cities = [...new Set(rows.map((r) => r.city))].sort((a, b) => a.localeCompare(b, "ro"));
  const niches = [...new Set(rows.flatMap((r) => r.niches))].sort((a, b) => NICHE_LABEL[a].localeCompare(NICHE_LABEL[b], "ro"));
  return { cities, niches };
}
