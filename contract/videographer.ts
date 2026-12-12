/**
 * M2 — the videographer: sells content (filming), not audience. No followers, no engagement.
 * Only the `main/` chat edits this file. Design: docs/MODULES.md → M2.
 */
import { z } from "zod";
import { Lei, Location, Niche } from "./domain";

export const VIDEO_SPECIALTIES = ["product", "event", "brand-film", "ad-clips"] as const;
export const EQUIPMENT_LEVELS = ["phone", "camera", "pro-drone"] as const;

export const VideoSpecialty = z.enum(VIDEO_SPECIALTIES);
export const EquipmentLevel = z.enum(EQUIPMENT_LEVELS);

export const VideographerProfile = z.object({
  id: z.string(),
  role: z.literal("videographer"),
  displayName: z.string().trim().min(1).max(60),
  location: Location,
  /** How far they travel to film, in km. A brief's city must be within it. */
  travelRadiusKm: z.number().int().min(0).max(1000),
  specialties: z.array(VideoSpecialty).min(1),
  equipment: EquipmentLevel,
  /** 3 portfolio clips (fictional in the demo): title + link. */
  portfolio: z
    .array(z.object({ title: z.string().trim().min(1).max(80), url: z.url() }))
    .max(3)
    .default([]),
  prices: z.object({ perClip: Lei, halfDay: Lei, fullDay: Lei }),
  deliveryDays: z.number().int().min(1).max(60),
  niches: z.array(Niche).max(3).default([]),
  bio: z.string().trim().max(280).default(""),
});

export type VideoSpecialty = z.infer<typeof VideoSpecialty>;
export type EquipmentLevel = z.infer<typeof EquipmentLevel>;
export type VideographerProfile = z.infer<typeof VideographerProfile>;
