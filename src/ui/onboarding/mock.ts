/**
 * Stand-in answers while `POST /api/profiles` and `/api/style/.../analyze` are not built (they return 404).
 * Deterministic, marked `ai` with a confidence, like the real analysis. Delete after the merge (see api.ts).
 */
import type { Niche } from "@contract/domain";
import type { StyleProfile } from "@contract/style";
import type { Answers } from "./flow";
import type { StyleRole } from "./api";

export const mockProfileId = (role: string) => `local-${role}-${Date.now().toString(36)}`;

/** Palettes are content (the person's brand colours), not interface colours. */
const PALETTES: Partial<Record<Niche, string[]>> = {
  "sneakers-streetwear": ["#111111", "#F2F2F2", "#E4572E", "#2E86AB"],
  fashion: ["#1C1C1C", "#EDE6DB", "#B08968", "#7F5539"],
  beauty: ["#F7D6D0", "#E8A598", "#B5838D", "#6D6875"],
  fitness: ["#0B0C10", "#45A29E", "#66FCF1", "#C5C6C7"],
  "food-drinks": ["#FFB703", "#FB8500", "#8ECAE6", "#023047"],
  travel: ["#0077B6", "#90E0EF", "#F4A261", "#264653"],
  tech: ["#0D1B2A", "#1B263B", "#415A77", "#E0E1DD"],
  gaming: ["#10002B", "#5A189A", "#E0AAFF", "#00F5D4"],
  music: ["#000000", "#F72585", "#4CC9F0", "#FFFFFF"],
  "art-design": ["#F94144", "#F9C74F", "#43AA8B", "#277DA1"],
};
const DEFAULT_PALETTE = ["#1F1F1F", "#F5F5F5", "#3A86FF", "#FFBE0B"];

export function mockStyle(role: StyleRole, id: string, a: Answers): StyleProfile {
  const niche = a.niches[0] ?? a.industry ?? "local-life";
  const energetic = ["sneakers-streetwear", "fitness", "gaming", "music"].includes(niche);
  return {
    ownerType: role,
    ownerId: id,
    palette: PALETTES[niche] ?? DEFAULT_PALETTE,
    temperature: energetic ? "cool" : "warm",
    saturation: energetic ? "vivid" : "muted",
    tone: {
      formalRelaxed: role === "business" ? 3 : 4,
      seriousPlayful: energetic ? 4 : 3,
      minimalRich: 2,
      premiumAccessible: 3,
      calmEnergetic: energetic ? 5 : 3,
      traditionalModern: 4,
    },
    content: {
      formats: [],
      styles: energetic ? ["raw-ugc", "humor"] : ["aesthetic", "story"],
      pace: energetic ? "fast" : "slow",
      faceOnCamera: role !== "business",
      onScreenText: true,
      music: energetic ? "trend" : "ambient",
    },
    fieldSources: { palette: "ai", tone: "ai", content: "ai", temperature: "ai", saturation: "ai" },
    confidence: { palette: 0.72, tone: 0.64, content: 0.7 },
  };
}
