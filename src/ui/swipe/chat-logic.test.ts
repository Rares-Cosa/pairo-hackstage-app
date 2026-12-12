import { describe, expect, it } from "vitest";
import { conversationsFor } from "./chat-logic";
import { applyTo, chatKey, decide, freshSwipe, sendMessage, setInterest } from "./store";

describe("conversations", () => {
  it("a business talks with whoever applied, except the declined ones", () => {
    const list = conversationsFor(freshSwipe(), { kind: "business", id: "bz-01" });
    const ids = list.map((c) => c.sellerId);
    expect(ids).toContain("cr-08");
    expect(ids).toContain("cr-01"); // accepted
    expect(ids).not.toContain("cr-05"); // declined
    expect(list[0]?.opener.from).toBe("seller");
  });

  it("the seller sees the same conversation, and a declined request closes it", () => {
    const s = applyTo(freshSwipe(), { sellerId: "cr-02", briefId: "br-01", deliverable: "reel-short-video", priceLei: 700, now: "2026-12-12T13:00:00Z" });
    expect(conversationsFor(s, { kind: "seller", id: "cr-02" }).map((c) => c.otherName)).toContain("Pasul Sneakers");
    const id = s.requests.find((r) => r.creatorId === "cr-02" && r.briefId === "br-01")!.id;
    const declined = decide(s, id, "bz-01", "declined");
    expect(conversationsFor(declined, { kind: "seller", id: "cr-02" }).map((c) => c.businessId)).not.toContain("bz-01");
  });

  it("Interesat opens a conversation; messages are trimmed, capped and sorted by last activity", () => {
    let s = setInterest(freshSwipe(), "bz-01", "cr-11", "yes");
    expect(conversationsFor(s, { kind: "seller", id: "cr-11" })[0]?.opener.text).toMatch(/lucrăm împreună/);
    s = sendMessage(s, chatKey("bz-01", "cr-11"), { from: "business", text: "  " + "a".repeat(600), at: "2026-12-13T10:00:00Z" });
    s = sendMessage(s, chatKey("bz-01", "cr-11"), { from: "business", text: "   ", at: "2026-12-13T10:01:00Z" });
    const c = conversationsFor(s, { kind: "business", id: "bz-01" })[0]!;
    expect(c.sellerId).toBe("cr-11");
    expect(c.messages).toHaveLength(1);
    expect(c.messages[0]?.text).toHaveLength(500);
  });
});
