import type { DatabaseSync } from "node:sqlite";
import type { z } from "zod";
import { PLANS, type Brief } from "@contract/domain";
import type { CreateBriefRequest } from "@contract/api";
import { transaction } from "../db";
import { AppError } from "../errors";
import { getBusiness } from "../profiles/businesses";
import { briefsThisMonth, insertBrief } from "./repo";

/** POST /api/briefs: a business (Free: 3 per month) or an event saves a confirmed brief. */
export function createBrief(db: DatabaseSync, ownerId: string, input: z.infer<typeof CreateBriefRequest>): Brief {
  return transaction(db, () => {
    const business = getBusiness(db, ownerId);
    const limit = business ? PLANS[business.plan].briefsPerMonth : null;
    if (limit !== null && briefsThisMonth(db, ownerId) >= limit) {
      throw new AppError(402, "plan_limit", `Planul Free include ${limit} brief-uri pe lună. Treceți la Pro pentru nelimitat.`);
    }
    return insertBrief(db, { ...input, businessId: ownerId });
  });
}
