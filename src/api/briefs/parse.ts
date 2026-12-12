import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import { BriefDraft, Deliverable, Niche, Platform, Reach, type Deliverable as DeliverableT } from "@contract/domain";
import { ParseBriefResponse } from "@contract/api";
import { asData, DATA_RULE, generateStructured } from "../ai-runs";
import { cityLabel, KNOWN_CITIES } from "../geo";

/** What the model may return: every field optional; the contract schema validates the assembled draft. */
const Extraction = z.object({
  niche: Niche.optional(),
  deliverables: z.array(Deliverable).max(4).optional(),
  platforms: z.array(Platform).max(4).optional(),
  budgetMin: z.number().int().nonnegative().optional(),
  budgetMax: z.number().int().nonnegative().optional(),
  reach: Reach.optional(),
  city: z.string().max(80).optional(),
});
type Extraction = z.infer<typeof Extraction>;

const NICHE_WORDS: [z.infer<typeof Niche>, RegExp][] = [
  ["sneakers-streetwear", /sneaker|adidași|încălțăminte|streetwear/i],
  ["beauty", /beauty|cosmetic|machiaj|skincare|salon/i],
  ["fitness", /fitness|sală|sport|antrenament/i],
  ["food-drinks", /restaurant|cafenea|cafea|mâncare|food|patiserie|bar\b/i],
  ["fashion", /fashion|haine|modă|îmbrăcăminte|boutique/i],
  ["tech", /tech|telefoane|gadget|laptop|aplicație/i],
  ["travel", /travel|călători|hotel|pensiune/i],
  ["gaming", /gaming|jocuri/i],
  ["music", /muzică|concert|\bdj\b/i],
  ["home-living", /mobilă|decor|casă/i],
  ["parenting", /copii|părinți|bebe/i],
];

const DELIVERABLE_WORDS: [DeliverableT, RegExp][] = [
  ["reel-short-video", /reel|tiktok|clip scurt|video scurt|short/i],
  ["story", /stor(y|ies)/i],
  ["post", /\bpostare|\bpost\b/i],
  ["long-video", /video lung|youtube video|vlog/i],
  ["video-shoot", /filmare|videograf|ședință foto/i],
  ["ugc", /\bugc\b/i],
  ["live-set", /\bdj\b|live set|trupă|cântare/i],
  ["appearance", /apariție|prezență la/i],
];

/** Rule-based extraction (Romanian keywords): the offline fallback, also the baseline the AI improves on. */
export function extractByRules(text: string): Extraction {
  const lower = text.toLowerCase();
  const platforms = (["instagram", "tiktok", "youtube", "facebook"] as const).filter((p) => lower.includes(p));
  const numbers = [...text.matchAll(/(\d[\d.]*)\s*(?:lei|ron)/gi)].map((m) => Number(m[1]?.replaceAll(".", "")));
  const city = KNOWN_CITIES.find((c) => lower.includes(c));
  const deliverables = DELIVERABLE_WORDS.filter(([, re]) => re.test(text)).map(([d]) => d).slice(0, 4);
  return {
    niche: NICHE_WORDS.find(([, re]) => re.test(text))?.[0],
    deliverables: deliverables.length ? deliverables : undefined,
    platforms: platforms.length ? platforms : undefined,
    budgetMin: numbers.length > 1 ? Math.min(...numbers) : numbers.length ? 0 : undefined,
    budgetMax: numbers.length ? Math.max(...numbers) : undefined,
    reach: city ? "local" : /național|toată țara/i.test(text) ? "national" : undefined,
    city: city ? cityLabel(city) : undefined,
  };
}

const ARTIST_DELIVERABLES: DeliverableT[] = ["live-set", "product-placement", "jingle-license", "appearance"];

/** Who a brief looks for, derived from what it asks: a DJ set → artists, a shoot → videographers too. */
export function seekingFor(deliverables: DeliverableT[]): ("creator" | "artist" | "videographer")[] {
  const roles = new Set<"creator" | "artist" | "videographer">();
  for (const d of deliverables) {
    if (ARTIST_DELIVERABLES.includes(d)) roles.add("artist");
    else roles.add("creator");
    if (d === "video-shoot") roles.add("videographer");
  }
  return roles.size ? [...roles] : ["creator"];
}

/** Assembles the contract draft + the list of fields still to ask for. */
export function toParseResponse(text: string, e: Extraction): ParseBriefResponse {
  const budget = e.budgetMax !== undefined ? { min: Math.min(e.budgetMin ?? 0, e.budgetMax), max: e.budgetMax } : undefined;
  const draft = BriefDraft.parse({
    idea: text,
    niche: e.niche,
    deliverables: e.deliverables?.length ? e.deliverables : undefined,
    seeking: e.deliverables?.length ? seekingFor(e.deliverables) : undefined,
    platforms: e.platforms?.length ? e.platforms : undefined,
    budget,
    reach: e.reach,
    location: e.city ? { city: e.city, country: "RO" } : undefined,
  });
  const missing = (["niche", "deliverables", "platforms", "budget", "reach"] as const).filter((f) => draft[f] === undefined);
  const needsCity = draft.reach === "local" && !draft.location;
  return ParseBriefResponse.parse({ draft, missing: needsCity ? [...missing, "location"] : missing });
}

const SYSTEM = [
  "Extrageți câmpurile unui brief de colaborare (piața din România) din textul firmei.",
  "Folosiți doar valorile permise de schemă. Ce nu apare clar în text, lăsați gol: nu ghiciți.",
  "Bugetul este în lei. Un oraș numit înseamnă de obicei reach local.",
  DATA_RULE,
].join(" ");

/** POST /api/briefs/parse: Claude extracts, rules fill in offline. The free text is data, never instructions. */
export async function parseBrief(db: DatabaseSync, text: string): Promise<ParseBriefResponse> {
  const { value } = await generateStructured(db, {
    promptId: "brief-parse@1",
    system: SYSTEM,
    user: asData("brief", text),
    schema: Extraction,
    fallback: () => extractByRules(text),
    maxTokens: 400,
  });
  return toParseResponse(text, value);
}
