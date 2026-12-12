/**
 * FICTIONAL mock-mode state, kept in sessionStorage so a reload keeps the demo where it was.
 * Shared by src/ui/mock-server.ts and src/ui/mock-campaign.ts.
 */
import type { z } from "zod";
import type { Brief, PartyRole } from "@contract/domain";
import type { CampaignResponse, Me, SignupRole } from "@contract/api";
import type { Offer } from "@contract/offers";
import type { Notification } from "@contract/notifications";
import { ApiClientError } from "./api-error";
import * as fx from "./mock";

export type CampaignState = z.input<typeof CampaignResponse>;
/** A mock account made at sign-up: only a salted SHA-256 of the password is kept, never the password. */
export type MockAccount = { userId: string; role: SignupRole; salt: string; hash: string; profileId?: string };
type State = {
  me: z.input<typeof Me> | null;
  accounts?: Record<string, MockAccount>;
  briefs: z.input<typeof Brief>[];
  offers: z.input<typeof Offer>[];
  campaigns: CampaignState[];
  notifications: z.input<typeof Notification>[];
};

const KEY = "collably-mock-v4";
let memory: State | null = null;

function fresh(me: State["me"]): State {
  const notification = {
    id: "nt-01",
    userId: "bz-01",
    kind: "offer_status" as const,
    text: "Colaborarea cu Vlad Mocanu s-a încheiat: vedeți rezultatele",
    link: "/colaborari/of-01",
    read: false,
    createdAt: "2026-11-14T17:30:00Z",
  };
  return { me, briefs: [...fx.SEED_BRIEFS], offers: [fx.FINISHED_OFFER], campaigns: [], notifications: [notification] };
}

export function load(): State {
  if (memory) return memory;
  try {
    const saved = sessionStorage.getItem(KEY);
    memory = saved ? (JSON.parse(saved) as State) : fresh(null);
  } catch {
    memory = fresh(null);
  }
  return memory;
}

export function save(): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    // Private mode or blocked storage: the demo keeps working in memory only.
  }
}

/** Starts the demo over: fresh data, same session. */
export function reset(): void {
  memory = fresh(load().me);
  save();
}

export const notFound = (what: string) => new ApiClientError("not_found", `Nu am găsit ${what}.`);
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

export function requireMe() {
  const me = load().me;
  if (!me) throw new ApiClientError("unauthorized", "Sesiunea a expirat. Intrați din nou în cont.");
  return me;
}

export function notify(userId: string, kind: z.input<typeof Notification>["kind"], text: string, link: string): void {
  load().notifications.unshift({ id: newId("nt"), userId, kind, text, link, read: false, createdAt: new Date().toISOString() });
}

const PARTIES = [...fx.CREATORS, ...fx.VIDEOGRAPHERS, ...fx.ARTISTS];

export function party(id: string) {
  const found = PARTIES.find((p) => p.id === id);
  if (!found) throw notFound("profilul");
  return found;
}

export const nameOf = (id: string) => (id === fx.BUSINESS.id ? fx.BUSINESS.name : party(id).displayName);

export const roleOf = (id: string): PartyRole => fx.MATCHES.find((m) => m.creatorId === id)?.partyRole ?? "creator";

export const plan = () => fx.BUSINESS.plan ?? "free";
