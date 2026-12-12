import { StyleFit, TONE_AXES, type StyleProfile } from "@contract/style";
import { paletteDistance } from "./color";

/** ΔE at which two palettes count as unrelated (CIE76; ~2 is "just noticeable", 50 is far apart). */
const PALETTE_FAR = 50;

const TONE_WORDS: Record<(typeof TONE_AXES)[number], [string, string]> = {
  formalRelaxed: ["formal", "relaxat"],
  seriousPlayful: ["serios", "jucăuș"],
  minimalRich: ["minimalist", "bogat"],
  premiumAccessible: ["premium", "accesibil"],
  calmEnergetic: ["calm", "energic"],
  traditionalModern: ["tradițional", "modern"],
};

const FORMAT_WORDS: Record<string, string> = { "reel-short-video": "reel", story: "story", post: "postare", ugc: "UGC", "long-video": "video lung" };

type Part = { score: number; reason?: string; risk?: string };

function palettePart(a: StyleProfile, b: StyleProfile): Part | undefined {
  if (!a.palette || !b.palette) return undefined;
  const closeness = Math.max(0, 1 - paletteDistance(a.palette, b.palette) / PALETTE_FAR);
  const same = Number(a.temperature !== undefined && a.temperature === b.temperature) + Number(a.saturation !== undefined && a.saturation === b.saturation);
  const score = closeness * 0.7 + (same / 2) * 0.3;
  const reason = score >= 0.6 ? "Paletă de culori apropiată de a brandului" : undefined;
  return { score, reason, risk: score < 0.35 ? "Culorile lui diferă de ale brandului" : undefined };
}

function tonePart(a: StyleProfile, b: StyleProfile): Part | undefined {
  const axes = TONE_AXES.filter((axis) => a.tone?.[axis] !== undefined && b.tone?.[axis] !== undefined);
  if (!a.tone || !b.tone || axes.length === 0) return undefined;
  const gaps = axes.map((axis) => ({ axis, gap: (b.tone?.[axis] ?? 0) - (a.tone?.[axis] ?? 0) }));
  const score = 1 - gaps.reduce((s, g) => s + Math.abs(g.gap), 0) / (axes.length * 4);
  const close = gaps.filter((g) => Math.abs(g.gap) <= 1).map((g) => TONE_WORDS[g.axis][(a.tone?.[g.axis] ?? 3) >= 3 ? 1 : 0]);
  const worst = gaps.reduce((w, g) => (Math.abs(g.gap) > Math.abs(w.gap) ? g : w));
  return {
    score,
    reason: close.length >= 2 ? `Același ton: ${close.slice(0, 2).join(" și ")}` : undefined,
    risk: Math.abs(worst.gap) >= 2 ? `Ton mai ${TONE_WORDS[worst.axis][worst.gap > 0 ? 1 : 0]} decât brandul` : undefined,
  };
}

function contentPart(a: StyleProfile, b: StyleProfile): Part | undefined {
  if (!a.content || !b.content) return undefined;
  const jaccard = (x: string[], y: string[]) => {
    const union = new Set([...x, ...y]);
    return union.size ? x.filter((v) => y.includes(v)).length / union.size : 0;
  };
  const shared = a.content.formats.filter((f) => b.content?.formats.includes(f));
  const score = (jaccard(a.content.formats, b.content.formats) + jaccard(a.content.styles, b.content.styles)) / 2;
  const reason = shared.length ? `Formate comune: ${shared.map((f) => FORMAT_WORDS[f] ?? f).join(", ")}` : undefined;
  return { score, reason };
}

/** M6 "Potrivire de stil X%": palette ΔE (Lab), tone distance, content overlap. Reasons only from explicit fields. */
export function styleFit(brand: StyleProfile | undefined, party: StyleProfile | undefined): StyleFit | undefined {
  if (!brand || !party) return undefined;
  const parts = [palettePart(brand, party), tonePart(brand, party), contentPart(brand, party)].filter((p): p is Part => !!p);
  if (parts.length === 0) return undefined;
  const score = Math.round((parts.reduce((s, p) => s + p.score, 0) / parts.length) * 100);
  const reasons = parts.map((p) => p.reason).filter((r): r is string => !!r).slice(0, 2);
  const risk = parts.map((p) => p.risk).find((r) => !!r);
  return StyleFit.parse({
    score,
    reasons: reasons.length ? reasons : [score >= 50 ? "Stil compatibil cu brandul" : "Stil diferit de al brandului"],
    risk,
  });
}
