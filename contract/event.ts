/**
 * Event role (club, festival, store launch): books artists and creators (as a buyer), and sells sponsorship
 * packages to businesses (as the delivering side of an offer). Only the `main/` chat edits this file.
 */
import { z } from "zod";
import { Lei, Location, Niche, PartyRole } from "./domain";

export const EVENT_KINDS = ["club", "festival", "launch"] as const;

export const SponsorPackage = z.object({
  name: z.string().trim().min(1).max(60),
  priceLei: Lei.min(1),
  includes: z.array(z.string().trim().min(1).max(120)).min(1).max(5),
});

export const EventProfile = z.object({
  id: z.string(),
  role: z.literal("event"),
  name: z.string().trim().min(1).max(80),
  kind: z.enum(EVENT_KINDS),
  date: z.iso.date(),
  location: Location,
  expectedAudience: z.number().int().positive(),
  niches: z.array(Niche).min(1).max(3),
  /** What the event is looking for: artists, creators, videographers. */
  seeking: z.array(PartyRole.exclude(["event"])).default([]),
  sponsorPackages: z.array(SponsorPackage).max(3).default([]),
  bio: z.string().trim().max(280).default(""),
});

export type SponsorPackage = z.infer<typeof SponsorPackage>;
export type EventProfile = z.infer<typeof EventProfile>;
