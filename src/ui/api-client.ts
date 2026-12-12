/**
 * The one typed client for every /api route in contract/api.ts. Each response is parsed with its contract schema;
 * errors become ApiClientError with the api's Romanian message.
 * Mock mode (default until the api is merged): NEXT_PUBLIC_USE_MOCK=0 turns it off and calls the real routes.
 */
import { z } from "zod";
import {
  ApiError,
  BriefList,
  BusinessInsightResponse,
  CampaignIdeasResponse,
  CampaignResponse,
  CollabMetricsResponse,
  MatchResponse,
  Me,
  NotificationList,
  OfferList,
  PrecheckResponse,
  ParseBriefResponse,
  StyleFitResponse,
  type CreateCampaignRequest,
  type SignupRole,
} from "@contract/api";
import { Brief, BusinessProfile, CreatorPublic, type BriefInput, type PartyRole, type Role } from "@contract/domain";
import { Offer, type OfferStatus } from "@contract/offers";
import { StyleProfile, type PrecheckRequest } from "@contract/style";
import { VideographerProfile } from "@contract/videographer";
import { ArtistProfile } from "@contract/artist";
import { ApiClientError, BAD_RESPONSE_ERROR, NETWORK_ERROR } from "./api-error";
import * as mock from "./mock-server";

export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "0";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function request<S extends z.ZodType>(schema: S, path: string, method = "GET", body?: unknown): Promise<z.infer<S>> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiClientError("network", NETWORK_ERROR);
  }
  const json: unknown = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const error = ApiError.safeParse(json);
    throw new ApiClientError(error.success ? error.data.error.code : String(response.status), error.success ? error.data.error.message : BAD_RESPONSE_ERROR);
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) throw new ApiClientError("bad_response", BAD_RESPONSE_ERROR);
  return parsed.data;
}

/** Mock path: same schema, a realistic delay, and the same error type. */
async function mocked<S extends z.ZodType>(schema: S, delayMs: number, produce: () => unknown): Promise<z.infer<S>> {
  await wait(delayMs);
  const parsed = schema.safeParse(await produce());
  if (!parsed.success) throw new ApiClientError("bad_fixture", BAD_RESPONSE_ERROR);
  return parsed.data;
}

const post = <S extends z.ZodType>(schema: S, path: string, body: unknown = {}) => request(schema, path, "POST", body);

export type PartyProfile = z.infer<typeof CreatorPublic> | z.infer<typeof VideographerProfile> | z.infer<typeof ArtistProfile>;
const PARTY_SCHEMA = { creator: CreatorPublic, videographer: VideographerProfile, artist: ArtistProfile } as const;
const PARTY_PATH = { creator: "creators", videographer: "videographers", artist: "artists" } as const;

export const api = {
  /** Demo accounts only: passwordless (the api refuses any other email). */
  login: (email: string, role: Role) =>
    USE_MOCK ? mocked(Me, 300, () => mock.login(email, role)) : post(Me, "/api/auth/login", { email, role }),
  signIn: (email: string, password: string) =>
    USE_MOCK ? mocked(Me, 300, () => mock.signIn(email, password)) : post(Me, "/api/auth/login", { email, password }),
  register: (email: string, password: string, role: SignupRole) =>
    USE_MOCK ? mocked(Me, 300, () => mock.register(email, password, role)) : post(Me, "/api/auth/register", { email, password, role }),
  me: () => (USE_MOCK ? mocked(Me, 0, mock.me) : request(Me, "/api/me")),
  logout: () => (USE_MOCK ? mocked(z.void(), 0, mock.logout) : request(z.null(), "/api/auth/logout", "POST").then(() => undefined)),

  /** Route not in contract/api.ts yet (asked of `main`): GET /api/businesses/[id]. */
  business: (id: string) =>
    USE_MOCK ? mocked(BusinessProfile, 150, () => mock.business(id)) : request(BusinessProfile, `/api/businesses/${id}`),
  insight: (businessId: string) =>
    USE_MOCK
      ? mocked(BusinessInsightResponse, 300, () => mock.insight(businessId))
      : request(BusinessInsightResponse, `/api/businesses/${businessId}/insight`),
  /** GET is not in contract/api.ts yet (PUT and analyze are): GET /api/style/business/[id]. */
  brandStyle: (businessId: string) =>
    USE_MOCK ? mocked(StyleProfile, 200, () => mock.style(businessId)) : request(StyleProfile, `/api/style/business/${businessId}`),
  analyzeBrandStyle: (businessId: string) =>
    USE_MOCK
      ? mocked(StyleProfile, 1800, () => mock.analyzeStyle(businessId))
      : post(StyleProfile, `/api/style/business/${businessId}/analyze`),

  parseBrief: (text: string) =>
    USE_MOCK ? mocked(ParseBriefResponse, 2500, () => mock.parseBrief(text)) : post(ParseBriefResponse, "/api/briefs/parse", { text }),
  createBrief: (input: BriefInput) =>
    USE_MOCK ? mocked(Brief, 300, () => mock.createBrief(input)) : post(Brief, "/api/briefs", input),
  brief: async (id: string) => {
    const list = USE_MOCK ? await mocked(BriefList, 100, mock.briefs) : await request(BriefList, "/api/briefs?scope=mine");
    const found = list.briefs.find((item) => item.id === id);
    if (!found) throw new ApiClientError("not_found", "Nu am găsit brief-ul. Scrieți unul nou.");
    return found;
  },

  matches: (briefId: string) =>
    USE_MOCK ? mocked(MatchResponse, 250, () => mock.matches(briefId)) : post(MatchResponse, "/api/matches", { briefId, limit: 20 }),
  /** Artists: GET /api/artists/[id] is not in contract/api.ts yet. */
  party: (id: string, role: Exclude<PartyRole, "event">): Promise<PartyProfile> =>
    USE_MOCK ? mocked(PARTY_SCHEMA[role], 100, () => mock.party(id)) : request(PARTY_SCHEMA[role], `/api/${PARTY_PATH[role]}/${id}`),
  styleFit: (businessId: string, creatorId: string) =>
    USE_MOCK
      ? mocked(StyleFitResponse, 150, () => mock.styleFit(creatorId))
      : request(StyleFitResponse, `/api/style/fit?businessId=${encodeURIComponent(businessId)}&creatorId=${encodeURIComponent(creatorId)}`),
  campaignIdeas: (briefId: string, creatorId: string) =>
    USE_MOCK
      ? mocked(CampaignIdeasResponse, 1200, () => mock.campaignIdeas(creatorId))
      : post(CampaignIdeasResponse, "/api/campaign-ideas", { briefId, creatorId }),

  createCampaign: (body: CreateCampaignRequest) =>
    USE_MOCK ? mocked(CampaignResponse, 900, () => mock.createCampaign(body)) : post(CampaignResponse, "/api/campaigns", body),
  campaign: (id: string) =>
    USE_MOCK ? mocked(CampaignResponse, 150, () => mock.campaign(id)) : request(CampaignResponse, `/api/campaigns/${id}`),
  negotiateCampaign: (id: string) =>
    USE_MOCK
      ? mocked(CampaignResponse, 1200, () => mock.negotiateCampaign(id))
      : post(CampaignResponse, `/api/campaigns/${id}/negotiate`),
  approveReplacement: (id: string, declinedId: string) =>
    USE_MOCK
      ? mocked(CampaignResponse, 900, () => mock.approveReplacement(id, declinedId))
      : post(CampaignResponse, `/api/campaigns/${id}/replacements`, { declinedId }),
  approveCampaign: (id: string) =>
    USE_MOCK ? mocked(CampaignResponse, 600, () => mock.approveCampaign(id)) : post(CampaignResponse, `/api/campaigns/${id}/approve`),

  offers: () => (USE_MOCK ? mocked(OfferList, 200, mock.offers) : request(OfferList, "/api/offers")),
  offer: async (id: string) => {
    const found = (await api.offers()).offers.find((item) => item.id === id);
    if (!found) throw new ApiClientError("not_found", "Nu am găsit oferta.");
    return found;
  },
  setOfferStatus: (id: string, to: OfferStatus) =>
    USE_MOCK ? mocked(Offer, 400, () => mock.setOfferStatus(id, to)) : post(Offer, `/api/offers/${id}/status`, { to }),

  precheck: (offerId: string, body: PrecheckRequest) =>
    USE_MOCK ? mocked(PrecheckResponse, 2000, () => mock.precheck(offerId, body)) : post(PrecheckResponse, `/api/offers/${offerId}/precheck`, body),

  notifications: () =>
    USE_MOCK ? mocked(NotificationList, 100, mock.notifications) : request(NotificationList, "/api/notifications"),
  markRead: (ids: string[]) =>
    USE_MOCK ? mocked(z.void(), 0, () => mock.markRead(ids)) : request(z.unknown(), "/api/notifications/read", "POST", { ids }).then(() => undefined),

  /** GET is not in contract/api.ts yet (POST is). `dailyViews` (7-day chart) is not in the contract either: null when real. */
  collab: async (offerId: string) => {
    if (!USE_MOCK) return { ...(await request(CollabMetricsResponse, `/api/collabs/${offerId}/metrics`)), dailyViews: null };
    await wait(300);
    const raw = mock.collab(offerId);
    return { ...CollabMetricsResponse.parse(raw), dailyViews: raw.dailyViews as number[] | null };
  },

  resetDemo: () => mocked(z.void(), 0, mock.reset),
};
