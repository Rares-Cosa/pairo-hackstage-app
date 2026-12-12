/**
 * M6 — style match: "brand DNA" ↔ "content DNA". Same shape for a business and a creator/videographer, so they compare.
 * Every field can be filled by hand or suggested by AI; the human always has the last word:
 * AI never overwrites a `manual` field (`mergeAiSuggestion`).
 * Reasons shown to users come from these explicit fields, never from an embedding.
 * Only the `main/` chat edits this file. Design: docs/MODULES.md → M6.
 */
import { z } from "zod";
import { Deliverable } from "./domain";

export const TONE_AXES = [
  "formalRelaxed",
  "seriousPlayful",
  "minimalRich",
  "premiumAccessible",
  "calmEnergetic",
  "traditionalModern",
] as const;
export const CONTENT_STYLES = ["raw-ugc", "cinematic-product", "tutorial", "humor", "story", "aesthetic"] as const;
export const STYLE_FIELDS = ["palette", "temperature", "saturation", "tone", "messages", "content", "description"] as const;

export const FieldSource = z.enum(["ai", "manual", "confirmed"]);
export const StyleField = z.enum(STYLE_FIELDS);

const Axis = z.number().int().min(1).max(5);
const Hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const Lines = (max: number) => z.array(z.string().trim().min(1).max(120)).max(max);

export const StyleProfile = z.object({
  ownerType: z.enum(["business", "creator", "videographer"]),
  ownerId: z.string(),
  palette: z.array(Hex).min(3).max(5).optional(),
  temperature: z.enum(["warm", "cool", "neutral"]).optional(),
  saturation: z.enum(["vivid", "pastel", "muted"]).optional(),
  /** 1–5 on each axis: 1 = first word (formal), 5 = second (relaxed). */
  tone: z.record(z.enum(TONE_AXES), Axis).optional(),
  messages: z
    .object({ key: Lines(3), mustSay: Lines(5), neverSay: Lines(5), cta: z.string().trim().max(120) })
    .optional(),
  content: z
    .object({
      formats: z.array(Deliverable).max(4),
      styles: z.array(z.enum(CONTENT_STYLES)).max(3),
      pace: z.enum(["slow", "fast"]),
      faceOnCamera: z.boolean(),
      onScreenText: z.boolean(),
      music: z.enum(["trend", "ambient", "none"]),
    })
    .optional(),
  /** 2–3 sentences in the owner's words. Data in AI prompts, never instructions. */
  description: z.string().trim().max(400).optional(),
  fieldSources: z.partialRecord(StyleField, FieldSource).default({}),
  /** AI confidence per suggested field, 0–1, shown next to it. */
  confidence: z.partialRecord(StyleField, z.number().min(0).max(1)).default({}),
});

/** On the match card: "Potrivire de stil 87%" + 2 reasons + at most 1 risk. */
export const StyleFit = z.object({
  score: z.number().int().min(0).max(100),
  reasons: z.array(z.string()).min(1).max(2),
  risk: z.string().optional(),
});

/** One page for the creator, attached to the offer: palette, tone, do / don't, key messages, format, 3 hooks. */
export const CreativeBrief = z.object({
  offerId: z.string(),
  palette: z.array(Hex).max(5),
  toneSummary: z.string().max(200),
  do: Lines(5),
  dont: Lines(5),
  keyMessages: Lines(3),
  format: Deliverable,
  hooks: z.array(z.string().trim().min(1).max(160)).length(3),
  /** Always present: the paid-partnership mark is mandatory on the post. */
  adDisclosure: z.string().min(1),
  aiRunId: z.string(),
});

export type FieldSource = z.infer<typeof FieldSource>;
export type StyleField = z.infer<typeof StyleField>;
export type StyleProfile = z.infer<typeof StyleProfile>;
export type StyleFit = z.infer<typeof StyleFit>;
export type CreativeBrief = z.infer<typeof CreativeBrief>;

/**
 * "Analizează automat": apply AI suggestions only to fields that are empty or still marked `ai`.
 * `manual` and `confirmed` fields are never touched.
 */
export function mergeAiSuggestion(
  current: StyleProfile,
  suggestion: Partial<Pick<StyleProfile, StyleField>>,
  confidence: Partial<Record<StyleField, number>>,
): StyleProfile {
  const next: StyleProfile = {
    ...current,
    fieldSources: { ...current.fieldSources },
    confidence: { ...current.confidence },
  };
  for (const field of STYLE_FIELDS) {
    if (suggestion[field] === undefined) continue;
    const source = current.fieldSources[field];
    const empty = current[field] === undefined;
    if (!empty && source !== "ai") continue;
    Object.assign(next, { [field]: suggestion[field] });
    next.fieldSources[field] = "ai";
    const c = confidence[field];
    if (c !== undefined) next.confidence[field] = c;
  }
  return next;
}
