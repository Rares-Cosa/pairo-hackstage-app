/**
 * FICTIONAL in-browser stand-in for the api routes (mock mode only). Returns raw objects; src/ui/api-client.ts
 * parses every one with the contract schema, so a fixture that drifts from contract/ fails loudly.
 * Campaign routes: src/ui/mock-campaign.ts. State: src/ui/mock-store.ts.
 */
import type { SignupRole } from "@contract/api";
import type { BriefInput, Role } from "@contract/domain";
import { canTransition, offerActor, type OfferStatus } from "@contract/offers";
import { mergeAiSuggestion, StyleProfile, type PrecheckRequest } from "@contract/style";
import { CollabMetrics, computeKpi } from "@contract/collabs";
import { ApiClientError } from "./api-error";
import { DEMO_ACCOUNTS, isDemoEmail } from "./demo-accounts";
import { OFFER_STATUS_LABEL } from "./labels";
import * as fx from "./mock";
import { creatorIdeas, parseBriefText, precheck as runPrecheck, videographerIdeas } from "./mock-ai";
import { load, nameOf, newId, notFound, notify, requireMe, save } from "./mock-store";

export { party, reset } from "./mock-store";
export { approveCampaign, approveReplacement, campaign, createCampaign, negotiateCampaign } from "./mock-campaign";

/** Passwordless login, as the api: demo addresses only, and never with another role than the seeded account's. */
export function login(email: string, role: Role) {
  const key = email.trim().toLowerCase();
  if (!isDemoEmail(key)) throw new ApiClientError("password_required", "Introduceți parola.");
  const account = DEMO_ACCOUNTS.find((item) => item.email === key);
  if (account && account.role !== role) throw new ApiClientError("role_mismatch", "Acest email are deja un cont cu alt rol.");
  const me = { userId: account?.profileId ?? newId("u"), email: key, role, profileId: account?.profileId ?? null };
  load().me = me;
  save();
  return me;
}

/** Mock only: salted SHA-256, so sessionStorage never holds the password itself. Needs localhost or https. */
async function digest(password: string, salt: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new ApiClientError("insecure_origin", "În modul demo, conturile noi merg doar pe http://localhost:3000.");
  }
  const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${password}`));
  return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function register(email: string, password: string, role: SignupRole) {
  const key = email.trim().toLowerCase();
  if (isDemoEmail(key)) {
    throw new ApiClientError("demo_email", "Adresele demo nu pot primi cont nou. Folosiți emailul dumneavoastră.");
  }
  const state = load();
  const accounts = (state.accounts ??= {});
  if (accounts[key]) throw new ApiClientError("email_taken", "Există deja un cont cu acest email. Intrați în cont.");
  const salt = newId("s");
  const account = { userId: newId("u"), role, salt, hash: await digest(password, salt) };
  accounts[key] = account;
  state.me = { userId: account.userId, email: key, role, profileId: null };
  save();
  return state.me;
}

export async function signIn(email: string, password: string) {
  const key = email.trim().toLowerCase();
  const state = load();
  const account = state.accounts?.[key];
  if (!account || account.hash !== (await digest(password, account.salt))) {
    throw new ApiClientError("invalid_credentials", "Email sau parolă greșită.");
  }
  state.me = { userId: account.userId, email: key, role: account.role, profileId: account.profileId ?? null };
  save();
  return state.me;
}

export const me = () => requireMe();

export function logout(): void {
  load().me = null;
  save();
}

export function business(id: string) {
  if (id !== fx.BUSINESS.id) throw notFound("firma");
  return fx.BUSINESS;
}

export function insight(id: string) {
  if (id !== fx.INSIGHT.businessId) throw notFound("analiza firmei");
  return { insight: fx.INSIGHT };
}

let brandStyle = fx.BRAND_STYLE;

export function style(id: string) {
  if (id !== fx.BRAND_STYLE.ownerId) throw notFound("profilul de stil");
  return brandStyle;
}

/** "Analizează automat": fills only empty or `ai` fields (mergeAiSuggestion). */
export function analyzeStyle(id: string) {
  const current = StyleProfile.parse(style(id));
  const suggestion = {
    messages: { key: ["Perechi originale, verificate", "Sfaturi de mărime"], mustSay: ["Codul de reducere"], neverSay: ["Cel mai ieftin din oraș"], cta: "Treceți pe la magazin" },
    content: { formats: ["reel-short-video" as const, "story" as const], styles: ["raw-ugc" as const, "humor" as const], pace: "fast" as const, faceOnCamera: true, onScreenText: true, music: "trend" as const },
  };
  brandStyle = mergeAiSuggestion(current, suggestion, { messages: 0.74, content: 0.81 });
  return brandStyle;
}

export function createBrief(input: BriefInput) {
  const me = requireMe();
  const brief = { ...input, id: newId("br"), businessId: me.profileId ?? fx.BUSINESS.id, createdAt: new Date().toISOString() };
  load().briefs.push(brief);
  save();
  return brief;
}

export const briefs = () => ({ briefs: load().briefs });

/** The brief extraction, with the business's own industry when the text names no niche. */
export function parseBrief(text: string) {
  const result = parseBriefText(text);
  if (result.draft.niche) return result;
  return { draft: { ...result.draft, niche: fx.BUSINESS.industry }, missing: result.missing.filter((m) => m !== "niche") };
}

export function matches(briefId: string) {
  const brief = load().briefs.find((item) => item.id === briefId);
  if (!brief) throw notFound("brief-ul");
  const wantsArtist = brief.deliverables.includes("live-set");
  const wantsCreator = brief.deliverables.some((d) => d !== "live-set");
  const list = fx.MATCHES.filter((m) => (m.partyRole === "artist" ? wantsArtist : wantsCreator));
  if (brief.budget.max >= 400) return { matches: list, closest: [], suggestions: [] };
  const closest = [...list].sort((a, b) => a.price - b.price).slice(0, 2).map((m) => ({ ...m, overBudget: true }));
  return {
    matches: [],
    closest,
    suggestions: [
      { field: "budget", text: "Măriți bugetul la 480 lei → 1 creator", resultCount: 1 },
      { field: "budget", text: "Măriți bugetul la 1.000 lei → 3 creatori", resultCount: 3 },
    ],
  };
}

export function styleFit(creatorId: string) {
  const fit = fx.STYLE_FITS[creatorId];
  if (!fit) throw notFound("potrivirea de stil");
  return { fit };
}

export function campaignIdeas(creatorId: string) {
  const creator = fx.CREATORS.find((c) => c.id === creatorId);
  if (creator) return { ideas: creatorIdeas(creator) };
  const videographer = fx.VIDEOGRAPHERS.find((v) => v.id === creatorId);
  if (videographer) return { ideas: videographerIdeas(videographer) };
  throw notFound("idei pentru acest profil");
}

export function offers() {
  const profileId = requireMe().profileId;
  return { offers: load().offers.filter((o) => o.businessId === profileId || o.creatorId === profileId) };
}

function findOffer(id: string) {
  const offer = load().offers.find((item) => item.id === id);
  if (!offer) throw notFound("oferta");
  return offer;
}

export function setOfferStatus(id: string, to: OfferStatus) {
  const profileId = requireMe().profileId ?? "";
  const offer = findOffer(id);
  const actor = offerActor(offer, profileId);
  if (!actor || !canTransition(offer, to, actor)) throw new ApiClientError("forbidden", "Nu puteți face această schimbare acum.");
  offer.status = to;
  offer.history.push({ status: to, at: new Date().toISOString(), by: actor });
  const other = actor === "business" ? offer.creatorId : offer.businessId;
  notify(other, "offer_status", `${nameOf(profileId)}: ${OFFER_STATUS_LABEL[to].toLowerCase()}`, `/oferte/${offer.id}`);
  save();
  return offer;
}

export function precheck(offerId: string, request: PrecheckRequest) {
  const offer = findOffer(offerId);
  return { result: runPrecheck(request, offer.discountCode ?? null) };
}

export function collab(offerId: string) {
  if (offerId !== fx.FINISHED_OFFER.id) throw new ApiClientError("not_found", "Încă nu sunt cifre pentru această colaborare.");
  const latest = CollabMetrics.parse(fx.FINISHED_METRICS.at(-1));
  const creator = fx.CREATORS.find((c) => c.id === fx.FINISHED_OFFER.creatorId);
  const followers = creator?.platforms.find((p) => p.platform === "instagram")?.followers ?? 0;
  return { metrics: fx.FINISHED_METRICS, kpi: computeKpi(fx.FINISHED_OFFER.amount, latest, followers), benchmarks: fx.BENCHMARKS, dailyViews: fx.FINISHED_DAILY_VIEWS };
}

export function notifications() {
  const userId = requireMe().profileId;
  const mine = load().notifications.filter((n) => n.userId === userId);
  return { notifications: mine, unread: mine.filter((n) => !n.read).length };
}

export function markRead(ids: string[]) {
  for (const n of load().notifications) if (ids.includes(n.id)) n.read = true;
  save();
}
