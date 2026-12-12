/** Who you can talk to: whoever applied or was asked (requests), plus creators a business marked "Interesat". */
import { DELIVERABLE_LABELS } from "../onboarding/labels";
import { formatLei } from "../format";
import { businessById, creatorName } from "./logic";
import { chatKey, type ChatMessage, type SwipeState } from "./store";

export type ChatSide = { kind: "business" | "seller"; id: string };

export type Conversation = {
  key: string;
  businessId: string;
  sellerId: string;
  /** The other party, as the viewer sees them. */
  otherId: string;
  otherName: string;
  /** What started it, shown first (never stored twice). */
  opener: ChatMessage;
  messages: ChatMessage[];
  lastAt: string;
};

function build(state: SwipeState, side: ChatSide, businessId: string, sellerId: string, opener: ChatMessage): Conversation {
  const key = chatKey(businessId, sellerId);
  const messages = state.messages[key] ?? [];
  const otherId = side.kind === "business" ? sellerId : businessId;
  const otherName = side.kind === "business" ? creatorName(sellerId) : (businessById(businessId)?.name ?? businessId);
  return { key, businessId, sellerId, otherId, otherName, opener, messages, lastAt: messages.at(-1)?.at ?? opener.at };
}

export function conversationsFor(state: SwipeState, side: ChatSide): Conversation[] {
  const list = new Map<string, Conversation>();
  for (const r of state.requests) {
    const mine = side.kind === "business" ? r.businessId === side.id : r.creatorId === side.id;
    if (!mine || r.status === "declined") continue;
    const opener: ChatMessage = { from: "seller", text: `Am aplicat: ${DELIVERABLE_LABELS[r.deliverable]} · ${formatLei(r.priceLei)}.`, at: r.createdAt };
    const c = build(state, side, r.businessId, r.creatorId, opener);
    if (!list.has(c.key)) list.set(c.key, c);
  }
  for (const [businessId, byCreator] of Object.entries(state.interest)) {
    for (const [sellerId, value] of Object.entries(byCreator)) {
      if (value !== "yes" || (side.kind === "business" ? businessId !== side.id : sellerId !== side.id)) continue;
      const opener: ChatMessage = { from: "business", text: "Ne-ar plăcea să lucrăm împreună.", at: "2026-12-12T12:00:00Z" };
      const c = build(state, side, businessId, sellerId, opener);
      if (!list.has(c.key)) list.set(c.key, c);
    }
  }
  return [...list.values()].sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}
