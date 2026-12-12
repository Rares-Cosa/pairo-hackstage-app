/**
 * FICTIONAL stand-ins for the AI outputs in mock mode: brief extraction, campaign ideas (M1), the AI ↔ AI thread (M4).
 * Deterministic rules on the fixtures in src/ui/mock.ts; the real ones come from the api.
 */
import type { z } from "zod";
import type { BriefDraft, CreatorPublic, Deliverable, Platform } from "@contract/domain";
import type { ParseBriefResponse } from "@contract/api";
import type { CampaignIdea } from "@contract/campaigns";
import type { NegotiationMessage } from "@contract/negotiation";
import type { VideographerProfile } from "@contract/videographer";
import { DELIVERABLE_LABEL } from "./labels";

type Missing = ParseBriefResponse["missing"][number];
type Draft = z.input<typeof BriefDraft>;
type Idea = z.input<typeof CampaignIdea>;
type Message = z.input<typeof NegotiationMessage>;

const CITIES = ["Botoșani", "Iași", "București", "Cluj-Napoca", "Timișoara", "Brașov", "Constanța", "Roman", "Suceava"];

/** "Botoșani" → "botosani": search ignores diacritics. */
export function plain(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

const NICHE_RULES: [RegExp, Draft["niche"]][] = [
  [/sneakers|adidas|tenis|incaltaminte|streetwear/, "sneakers-streetwear"],
  [/moda|haine|tinute/, "fashion"],
  [/cafenea|restaurant|mancare|patiserie/, "food-drinks"],
  [/fitness|sala de sport/, "fitness"],
  [/machiaj|cosmetic|beauty/, "beauty"],
];

const DELIVERABLE_RULES: [RegExp, Deliverable][] = [
  [/reel|clip|video scurt/, "reel-short-video"],
  [/filmare|videograf/, "video-shoot"],
  [/ugc/, "ugc"],
  [/story/, "story"],
  [/postare/, "post"],
  [/\bdj\b|trupa|set live|concert/, "live-set"],
];

const ARTIST_DELIVERABLES: Deliverable[] = ["live-set", "product-placement", "jingle-license", "appearance"];

const PLATFORM_RULES: [RegExp, Platform][] = [
  [/instagram|insta\b/, "instagram"],
  [/tiktok/, "tiktok"],
  [/youtube/, "youtube"],
  [/facebook/, "facebook"],
];

function toLei(digits: string): number {
  return Number(digits.replace(/\./g, ""));
}

/** Extracts the brief fields from free text, the way the AI route will. */
export function parseBriefText(text: string): { draft: Draft; missing: Missing[] } {
  const source = plain(text);
  const draft: Draft = { idea: text.trim() };
  draft.niche = NICHE_RULES.find(([rule]) => rule.test(source))?.[1];
  const deliverables = DELIVERABLE_RULES.filter(([rule]) => rule.test(source)).map(([, d]) => d).slice(0, 4);
  if (deliverables.length > 0) {
    draft.deliverables = deliverables;
    const artist = deliverables.some((d) => ARTIST_DELIVERABLES.includes(d));
    const creator = deliverables.some((d) => !ARTIST_DELIVERABLES.includes(d));
    draft.seeking = [...(creator ? (["creator"] as const) : []), ...(artist ? (["artist"] as const) : [])];
  }
  const platforms = PLATFORM_RULES.filter(([rule]) => rule.test(source)).map(([, platform]) => platform);
  if (platforms.length > 0) draft.platforms = platforms;
  const range = /(\d[\d.]*)\s*(?:-|–|si)\s*(\d[\d.]*)\s*lei/.exec(source);
  const single = /(\d[\d.]*)\s*lei/.exec(source);
  if (range?.[1] && range[2]) draft.budget = { min: toLei(range[1]), max: toLei(range[2]) };
  else if (single?.[1]) draft.budget = { min: 0, max: toLei(single[1]) };
  const city = CITIES.find((name) => source.includes(plain(name)));
  if (city) {
    draft.reach = "local";
    draft.location = { city, country: "RO" };
  } else if (/national|toata tara/.test(source)) draft.reach = "national";
  const missing: Missing[] = [];
  if (!draft.niche) missing.push("niche");
  if (!draft.deliverables) missing.push("deliverables");
  if (!draft.platforms) missing.push("platforms");
  if (!draft.budget) missing.push("budget");
  if (!draft.reach) missing.push("reach");
  return { draft, missing };
}

/** Socialinsider reach rate for 10–50k followers (docs/MARKET.md). */
const REACH_RATE = 0.055;

function priceOf(creator: z.input<typeof CreatorPublic>, wanted: Deliverable[]): number {
  for (const deliverable of wanted) {
    const found = creator.deliverables.find((item) => item.deliverable === deliverable);
    if (found) return found.priceFrom;
  }
  return creator.deliverables[0]?.priceFrom ?? 0;
}

function estimate(followers: number, engagement: number, price: number) {
  const views = Math.round(followers * REACH_RATE);
  return {
    estimatedViews: views,
    estimatedEngagements: Math.round(views * engagement),
    estimatedCpm: views > 0 ? Math.round((price / views) * 100000) / 100 : null,
  };
}

const NO_KPI = { estimatedViews: null, estimatedEngagements: null, estimatedCpm: null };

export function creatorIdeas(creator: z.input<typeof CreatorPublic>): Idea[] {
  const main = [...creator.platforms].sort((a, b) => b.followers - a.followers)[0];
  const platform = main?.platform ?? "instagram";
  const followers = main?.followers ?? 0;
  const engagement = main?.engagementRate ?? 0;
  const reel = priceOf(creator, ["reel-short-video", "post"]);
  const post = priceOf(creator, ["post", "story", "reel-short-video"]);
  const story = priceOf(creator, ["story", "post", "reel-short-video"]);
  const audience = creator.audience
    ? `Audiența are mai ales ${creator.audience.ageRange} ani și e din ${creator.audience.topCities?.[0] ?? creator.location.city}.`
    : `Lucrează în ${creator.location.city}, aproape de magazin.`;
  return [
    {
      type: "unboxing-review",
      concept: "Desface perechea nouă din colecția de iarnă și o poartă o zi prin oraș.",
      format: "reel-short-video",
      platform,
      why: audience,
      ...estimate(followers, engagement, reel),
      priceLei: reel,
    },
    {
      type: "in-store-event",
      concept: "Sâmbătă după-amiază în magazin: probă de mărimi și întâlnire cu urmăritorii.",
      format: "story",
      platform,
      why: `Comunitate activă: ${Math.round(engagement * 1000) / 10} interacțiuni la 100 de urmăritori.`.replace(".", ","),
      ...NO_KPI,
      priceLei: story,
    },
    {
      type: "local-collab-discount-code",
      concept: "Cod de reducere personal pentru urmăritori, valabil 14 zile, cu vânzările urmărite.",
      format: "post",
      platform,
      why: "Vedeți exact câte vânzări aduce colaborarea, prin cod.",
      ...estimate(followers, engagement, post),
      priceLei: post,
    },
  ];
}

export function videographerIdeas(videographer: z.input<typeof VideographerProfile>): Idea[] {
  const { prices } = videographer;
  const why = `Livrează în ${videographer.deliveryDays} zile și filmează în ${videographer.location.city}.`;
  return [
    { type: "product-shoot", concept: "Clipuri curate cu 5 modele din colecția de iarnă, pe fundal din magazin.", format: "video-shoot", platform: "instagram", why, ...NO_KPI, priceLei: prices.halfDay },
    { type: "ad-clip-pack", concept: "Trei clipuri verticale de 15 secunde, gata de pus în reclame.", format: "reel-short-video", platform: "instagram", why: "Specializat pe clipuri pentru reclame.", ...NO_KPI, priceLei: prices.perClip * 3 },
    { type: "brand-film", concept: "Un film scurt despre magazin și oamenii lui, pentru pagina principală.", format: "long-video", platform: "youtube", why, ...NO_KPI, priceLei: prices.fullDay },
  ];
}

const round10 = (value: number) => Math.round(value / 10) * 10;

/** The 3 agent messages (M4): offer → counter → agree, all within both owners' limits. */
export function negotiationMessages(input: {
  businessName: string;
  partyName: string;
  deliverable: Deliverable;
  askingPrice: number;
  maxPrice: number;
  deadline: string;
  now: Date;
}): { messages: Message[]; agreed: number } {
  const offer = Math.min(round10(input.askingPrice * 0.88), input.maxPrice);
  const counter = Math.max(offer, round10(input.askingPrice * 0.96));
  const agreed = Math.min(counter, input.maxPrice);
  const live = ARTIST_DELIVERABLES.includes(input.deliverable);
  const what = DELIVERABLE_LABEL[input.deliverable].toLowerCase();
  const terms = live
    ? `la lansarea din ${input.deadline}`
    : `livrat până la ${input.deadline}, cu dreptul de a folosi clipul în reclamele noastre. Postarea va purta marcajul „#reclamă”`;
  const at = (seconds: number) => new Date(input.now.getTime() + seconds * 1000).toISOString();
  const subject = `Colaborare ${input.businessName}: lansarea de iarnă`.slice(0, 60);
  const reply = `Re: ${subject}`.slice(0, 60);
  return {
    agreed,
    messages: [
      {
        fromRole: "business",
        subject,
        body: `Bună ziua, ${input.partyName},\n\nVă scriem din partea ${input.businessName}. Pregătim lansarea colecției de iarnă și credem că vă potriviți cu publicul nostru.\n\nVă propunem: ${what}, ${terms}. Oferta noastră este de ${offer} lei.\n\nVă mulțumim și așteptăm răspunsul dumneavoastră.`,
        proposalLei: offer,
        intent: "offer",
        at: at(0),
        aiRunId: "mock-run-1",
      },
      {
        fromRole: "creator",
        subject: reply,
        body: `Bună ziua,\n\nVă mulțumesc pentru propunere. Tariful meu pentru ${what} este ${input.askingPrice} lei; pentru această colaborare vă pot oferi ${counter} lei.\n\nTermenul îmi convine.`,
        proposalLei: counter,
        intent: "counter",
        at: at(7),
        aiRunId: "mock-run-2",
      },
      {
        fromRole: "business",
        subject: reply,
        body: `Bună ziua,\n\nSuntem de acord cu ${agreed} lei, în condițiile de mai sus. Oferta finală o confirmă echipa noastră în aplicație.\n\nVă mulțumim!`,
        proposalLei: agreed,
        intent: "agree",
        at: at(14),
        aiRunId: "mock-run-3",
      },
    ],
  };
}

/** Pre-post check (M6): caption + cover against the brand's must-say / never-say / ad mark / tone / colours. */
export function precheck(request: { caption: string; coverImage?: string }, discountCode: string | null) {
  const caption = plain(request.caption);
  const hasCode = discountCode ? caption.includes(plain(discountCode)) : true;
  const neverSay = /cel mai ieftin|replica|stoc nelimitat/.test(caption);
  const adMark = /#reclama|colaborare platita|parteneriat platit/.test(caption);
  const checks = [
    { kind: "mustSay" as const, label: "Codul de reducere apare în text", ok: hasCode, fix: hasCode ? undefined : `Adăugați codul ${discountCode ?? ""} în descriere.` },
    { kind: "neverSay" as const, label: "Fără promisiuni interzise de brand", ok: !neverSay, fix: neverSay ? "Scoateți „cel mai ieftin din oraș”, „replică” sau „stoc nelimitat”: brandul nu le folosește." : undefined },
    { kind: "adMark" as const, label: "Marcajul de reclamă", ok: adMark, fix: adMark ? undefined : "Adăugați „#reclamă” sau „colaborare plătită” la început." },
    { kind: "tone" as const, label: "Ton relaxat, ca al brandului", ok: true },
    { kind: "colors" as const, label: request.coverImage ? "Coperta are culorile brandului" : "Coperta nu a fost încărcată", ok: Boolean(request.coverImage), fix: request.coverImage ? undefined : "Încărcați coperta ca să verificăm culorile." },
  ];
  return { ok: checks.every((c) => c.ok), checks, aiRunId: "mock-precheck" };
}
