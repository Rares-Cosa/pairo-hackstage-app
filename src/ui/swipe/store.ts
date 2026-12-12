/**
 * FICTIONAL mock-mode state for the swipe screens: requests (apply → accept/decline) and "Interesat / Nu".
 * Kept in sessionStorage like src/ui/mock-store.ts, so one tab can switch accounts and see the other side.
 * The pure functions take and return the state (tested); the hook below wires them to React.
 */
"use client";
import { useSyncExternalStore } from "react";
import type { Deliverable } from "@contract/domain";
import { notify, save as saveMock } from "../mock-store";
import { SEED_REQUESTS, type SwipeStatus } from "../../../demo/seed-swipe";
import { briefById, businessById, creatorName } from "./logic";

export type SwipeRequest = {
  id: string;
  briefId: string;
  businessId: string;
  creatorId: string;
  deliverable: Deliverable;
  priceLei: number;
  status: SwipeStatus;
  createdAt: string;
};

export type Interest = "yes" | "no";

export type SwipeState = {
  requests: SwipeRequest[];
  /** Seller id → briefs they passed on ("Treci" / "Nu"). */
  passed: Record<string, string[]>;
  /** Business id → creator id → "Interesat" or "Nu". */
  interest: Record<string, Record<string, Interest>>;
  /** Conversation key (`chatKey`) → messages, oldest first. */
  messages: Record<string, ChatMessage[]>;
};

export type ChatMessage = { from: "business" | "seller"; text: string; at: string };

/** One conversation per business × seller pair. */
export const chatKey = (businessId: string, sellerId: string) => `${businessId}:${sellerId}`;

export function freshSwipe(): SwipeState {
  return {
    requests: SEED_REQUESTS.map((r) => ({ ...r, businessId: briefById(r.briefId)?.businessId ?? "" })),
    passed: {},
    interest: {},
    messages: {},
  };
}

export class SwipeError extends Error {}

export function applyTo(state: SwipeState, input: { sellerId: string; briefId: string; deliverable: Deliverable; priceLei: number; now: string }): SwipeState {
  const brief = briefById(input.briefId);
  if (!brief) throw new SwipeError("Nu am găsit brieful.");
  if (state.requests.some((r) => r.briefId === input.briefId && r.creatorId === input.sellerId)) throw new SwipeError("Ați aplicat deja.");
  const request: SwipeRequest = {
    id: `rq-${input.now.replace(/\D/g, "").slice(-9)}${state.requests.length}`,
    briefId: brief.id, businessId: brief.businessId, creatorId: input.sellerId,
    deliverable: input.deliverable, priceLei: input.priceLei, status: "pending", createdAt: input.now,
  };
  return { ...state, requests: [request, ...state.requests] };
}

/** Only the business that owns the brief decides, and only once. */
export function decide(state: SwipeState, requestId: string, businessId: string, status: "accepted" | "declined"): SwipeState {
  const found = state.requests.find((r) => r.id === requestId);
  if (!found || found.businessId !== businessId) throw new SwipeError("Nu am găsit cererea.");
  if (found.status !== "pending") throw new SwipeError("Cererea are deja un răspuns.");
  return { ...state, requests: state.requests.map((r) => (r.id === requestId ? { ...r, status } : r)) };
}

export function pass(state: SwipeState, sellerId: string, briefId: string): SwipeState {
  const list = state.passed[sellerId] ?? [];
  return list.includes(briefId) ? state : { ...state, passed: { ...state.passed, [sellerId]: [...list, briefId] } };
}

export const unpassAll = (state: SwipeState, sellerId: string): SwipeState => ({ ...state, passed: { ...state.passed, [sellerId]: [] } });

export function setInterest(state: SwipeState, businessId: string, creatorId: string, value: Interest): SwipeState {
  return { ...state, interest: { ...state.interest, [businessId]: { ...state.interest[businessId], [creatorId]: value } } };
}

export function sendMessage(state: SwipeState, key: string, message: ChatMessage): SwipeState {
  const text = message.text.trim().slice(0, 500);
  if (!text) return state;
  return { ...state, messages: { ...state.messages, [key]: [...(state.messages[key] ?? []), { ...message, text }] } };
}

export const requestsForSeller = (state: SwipeState, sellerId: string) => state.requests.filter((r) => r.creatorId === sellerId);
export const requestsForBusiness = (state: SwipeState, businessId: string) => state.requests.filter((r) => r.businessId === businessId);

// ── Storage + React ─────────────────────────────────────────────────────────────

const KEY = "collably-swipe-v2";
let memory: SwipeState | null = null;
const listeners = new Set<() => void>();
const SERVER_STATE = freshSwipe();

function read(): SwipeState {
  if (memory) return memory;
  try {
    const saved = sessionStorage.getItem(KEY);
    memory = saved ? (JSON.parse(saved) as SwipeState) : freshSwipe();
  } catch {
    memory = freshSwipe();
  }
  return memory;
}

function write(next: SwipeState): void {
  memory = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private mode or blocked storage: the demo keeps working in memory only.
  }
  listeners.forEach((l) => l());
}

export function useSwipe(): SwipeState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => SERVER_STATE,
  );
}

/** The actions screens call. Each one also rings the other side's bell. */
export const swipe = {
  apply(sellerId: string, briefId: string, deliverable: Deliverable, priceLei: number): void {
    const next = applyTo(read(), { sellerId, briefId, deliverable, priceLei, now: new Date().toISOString() });
    write(next);
    const businessId = briefById(briefId)?.businessId ?? "";
    notify(businessId, "application_received", `Cerere nouă de la ${creatorName(sellerId)}`, "/cereri");
    saveMock();
  },
  decide(requestId: string, businessId: string, status: "accepted" | "declined"): void {
    const next = decide(read(), requestId, businessId, status);
    write(next);
    const r = next.requests.find((x) => x.id === requestId);
    const name = businessById(businessId)?.name ?? "Firma";
    if (r) notify(r.creatorId, "offer_status", `${name} ${status === "accepted" ? "a acceptat" : "a refuzat"} cererea`, "/afaceri");
    saveMock();
  },
  pass: (sellerId: string, briefId: string) => write(pass(read(), sellerId, briefId)),
  unpassAll: (sellerId: string) => write(unpassAll(read(), sellerId)),
  interest: (businessId: string, creatorId: string, value: Interest) => write(setInterest(read(), businessId, creatorId, value)),
  send: (key: string, from: ChatMessage["from"], text: string) => write(sendMessage(read(), key, { from, text, at: new Date().toISOString() })),
  reset: () => write(freshSwipe()),
};
