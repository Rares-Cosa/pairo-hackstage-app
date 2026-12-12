import { describe, expect, it } from "vitest";
import { seededDb } from "../testing";
import { listNotifications } from "../notifications";
import { changeStatus, createOffer, reviewOffer, trackClick } from "./service";

const input = { creatorId: "cr-01", briefId: "br-01", deliverable: "reel-short-video" as const, amount: 650, deadline: "2026-12-18", usageRights: true, message: "" };

describe("offers", () => {
  it("commission on top, unique code + link, creator notified", () => {
    const db = seededDb();
    const offer = createOffer(db, "bz-01", input);
    expect(offer).toMatchObject({ commission: 65, businessTotal: 715, status: "sent" });
    expect(offer.discountCode).toMatch(/^ATELIER-ANA\d\d$/);
    expect(offer.trackingSlug).toMatch(/^ana-[a-z0-9]{4}$/);
    expect(listNotifications(db, "user-cr-01").notifications[0]?.link).toBe(`/oferte/${offer.id}`);
  });

  it("a double click does not create the same offer twice", () => {
    const db = seededDb();
    createOffer(db, "bz-01", input);
    expect(() => createOffer(db, "bz-01", input)).toThrow("deja o ofertă");
  });

  it("the full simulated payment path, each step by the right side", () => {
    const db = seededDb();
    const { id } = createOffer(db, "bz-01", input);
    expect(() => changeStatus(db, "bz-01", id, "accepted")).toThrow("nu poate deveni");
    expect(() => changeStatus(db, "cr-02", id, "accepted")).toThrow("acces");
    changeStatus(db, "cr-01", id, "accepted");
    changeStatus(db, "bz-01", id, "paid_held");
    changeStatus(db, "cr-01", id, "delivered");
    changeStatus(db, "bz-01", id, "revision_requested");
    changeStatus(db, "cr-01", id, "delivered");
    expect(() => changeStatus(db, "bz-01", id, "revision_requested")).toThrow();
    const done = changeStatus(db, "bz-01", id, "released");
    expect(done.history.map((h) => h.status)).toEqual(["sent", "accepted", "paid_held", "delivered", "revision_requested", "delivered", "released"]);
  });

  it("reviews once per side, only after release", () => {
    const db = seededDb();
    const { id } = createOffer(db, "bz-01", input);
    expect(() => reviewOffer(db, "bz-01", id, 5, "")).toThrow("după ce banii");
    expect(() => reviewOffer(db, "bz-01", "of-01", 5, "")).toThrow("deja");
  });

  it("tracking counts the click and goes only to the business's saved site", () => {
    const db = seededDb();
    expect(trackClick(db, "radu-k3p9")).toBe("https://atelier-talpa.example");
    expect(trackClick(db, "nope-0000")).toBe("/");
    expect(db.prepare("SELECT COUNT(*) AS n FROM tracking_clicks").get()?.n).toBe(1);
  });
});
