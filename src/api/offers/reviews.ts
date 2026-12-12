import type { DatabaseSync } from "node:sqlite";
import type { RatingSummary } from "@contract/domain";
import { Review } from "@contract/offers";
import { newId, nowIso } from "../ids";

type NewReview = { offerId: string; fromUserId: string; toUserId: string; rating: number; text?: string };

export function insertReview(db: DatabaseSync, review: NewReview): Review {
  const saved = Review.parse({ ...review, id: newId(), text: review.text ?? "", createdAt: nowIso() });
  db.prepare(
    `INSERT INTO reviews (id, offer_id, from_user_id, to_user_id, rating, text, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(saved.id, saved.offerId, saved.fromUserId, saved.toUserId, saved.rating, saved.text, saved.createdAt, saved.createdAt);
  return saved;
}

export function hasReviewed(db: DatabaseSync, offerId: string, fromUserId: string): boolean {
  return db.prepare("SELECT 1 FROM reviews WHERE offer_id = ? AND from_user_id = ?").get(offerId, fromUserId) !== undefined;
}

export function listReviewsFor(db: DatabaseSync, toUserId: string): Review[] {
  return db
    .prepare("SELECT * FROM reviews WHERE to_user_id = ? ORDER BY created_at DESC")
    .all(toUserId)
    .map((r) =>
      Review.parse({
        id: r.id, offerId: r.offer_id, fromUserId: r.from_user_id, toUserId: r.to_user_id,
        rating: r.rating, text: r.text, createdAt: r.created_at,
      }),
    );
}

/** Average stars per user id (feeds the match score). Users without reviews are absent. */
export function ratingsByUser(db: DatabaseSync): Map<string, RatingSummary> {
  const rows = db.prepare("SELECT to_user_id, AVG(rating) AS avg, COUNT(*) AS n FROM reviews GROUP BY to_user_id").all();
  return new Map(
    rows.map((r) => [String(r.to_user_id), { average: Math.round(Number(r.avg) * 10) / 10, count: Number(r.n) }]),
  );
}
