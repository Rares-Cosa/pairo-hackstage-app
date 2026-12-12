import type { DatabaseSync } from "node:sqlite";
import { BusinessProfile } from "@contract/domain";
import { nowIso } from "../ids";

type Row = Record<string, unknown>;

/** Saves a business profile, its goals, ticks and social handles. `website` is the only target of tracking-link redirects. */
export function insertBusiness(db: DatabaseSync, userId: string, profile: BusinessProfile): void {
  const now = nowIso();
  db.prepare(
    `INSERT INTO businesses (id, user_id, name, industry, industry_text, reach, city, country, budget_min, budget_max, plan, website,
       customer_age_range, customer_women_share, bio, success_metric, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    profile.id, userId, profile.name, profile.industry, profile.industryText, profile.reach, profile.location.city,
    profile.location.country, profile.budget.min, profile.budget.max, profile.plan, profile.website ?? null,
    profile.customer?.ageRange ?? null, profile.customer?.womenShare ?? null, profile.bio, profile.successMetric ?? null, now, now,
  );
  const goal = db.prepare("INSERT INTO business_goals (business_id, goal) VALUES (?, ?)");
  for (const g of profile.goals) goal.run(profile.id, g);
  const offering = db.prepare("INSERT INTO business_offerings (business_id, offering) VALUES (?, ?)");
  for (const o of profile.offerings) offering.run(profile.id, o);
  const social = db.prepare("INSERT INTO business_socials (business_id, platform, handle) VALUES (?, ?, ?)");
  for (const s of profile.socials) social.run(profile.id, s.platform, s.handle);
}

export function getBusiness(db: DatabaseSync, id: string): BusinessProfile | undefined {
  const row = db.prepare("SELECT * FROM businesses WHERE id = ?").get(id) as Row | undefined;
  if (!row) return undefined;
  const goals = db.prepare("SELECT goal FROM business_goals WHERE business_id = ? ORDER BY goal").all(id);
  const offerings = db.prepare("SELECT offering FROM business_offerings WHERE business_id = ? ORDER BY offering").all(id);
  const socials = db.prepare("SELECT platform, handle FROM business_socials WHERE business_id = ? ORDER BY platform").all(id);
  return BusinessProfile.parse({
    id: row.id,
    role: "business",
    name: row.name,
    bio: row.bio ?? "",
    industry: row.industry,
    industryText: row.industry_text,
    offerings: offerings.map((o) => o.offering),
    website: row.website ?? undefined,
    socials: socials.map((x) => ({ platform: x.platform, handle: x.handle })),
    reach: row.reach,
    location: { city: row.city, country: row.country },
    goals: goals.map((g) => g.goal),
    successMetric: row.success_metric ?? undefined,
    customer: row.customer_age_range ? { ageRange: row.customer_age_range, womenShare: row.customer_women_share } : undefined,
    budget: { min: row.budget_min, max: row.budget_max },
    plan: row.plan,
  });
}

export function businessWebsite(db: DatabaseSync, id: string): string | null {
  const row = db.prepare("SELECT website FROM businesses WHERE id = ?").get(id);
  return row?.website ? String(row.website) : null;
}

export function setBusinessPlan(db: DatabaseSync, id: string, plan: BusinessProfile["plan"]): void {
  db.prepare("UPDATE businesses SET plan = ?, updated_at = ? WHERE id = ?").run(plan, nowIso(), id);
}
