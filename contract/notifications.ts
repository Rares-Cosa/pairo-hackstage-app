/**
 * In-app notifications (the bell). Nothing is emailed or pushed outside the app.
 * Only the `main/` chat edits this file.
 */
import { z } from "zod";

export const NOTIFICATION_KINDS = [
  "offer_received",
  "offer_status", // accepted, paid, delivered, released…
  "negotiation_ready", // AI threads finished, waiting for approval
  "replacement_suggested", // a campaign party declined; AI proposes the next one
  "application_received",
  "review_received",
] as const;

export const Notification = z.object({
  id: z.string(),
  userId: z.string(),
  kind: z.enum(NOTIFICATION_KINDS),
  /** Romanian, one line, shown in the bell menu. */
  text: z.string().min(1).max(160),
  /** In-app path to open, e.g. "/oferte/o-12". Never an external URL. */
  link: z.string().regex(/^\/[^/]/),
  read: z.boolean(),
  createdAt: z.iso.datetime(),
});

export type Notification = z.infer<typeof Notification>;
