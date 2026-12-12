/**
 * FICTIONAL demo data — no real people, companies or brands (hackathon rule).
 * Part of the seed (import from `demo/seed.ts`): M6 style profiles (brand DNA ↔ content DNA).
 * fieldSources are mixed on purpose: `manual` fields are never overwritten by "Analizează automat" (mergeAiSuggestion).
 */
import { z } from "zod";
import { type Deliverable } from "../contract/domain";
import { StyleProfile, type FieldSource, type StyleField } from "../contract/style";

type Tone = [number, number, number, number, number, number];
type Content = { formats: Deliverable[]; styles: ("raw-ugc" | "cinematic-product" | "tutorial" | "humor" | "story" | "aesthetic")[]; pace: "slow" | "fast"; faceOnCamera: boolean; onScreenText: boolean; music: "trend" | "ambient" | "none" };

/** Axes in order: formalRelaxed, seriousPlayful, minimalRich, premiumAccessible, calmEnergetic, traditionalModern (1–5). */
function tone([formalRelaxed, seriousPlayful, minimalRich, premiumAccessible, calmEnergetic, traditionalModern]: Tone) {
  return { formalRelaxed, seriousPlayful, minimalRich, premiumAccessible, calmEnergetic, traditionalModern };
}

function creatorStyle(
  ownerId: string,
  palette: string[],
  temperature: "warm" | "cool" | "neutral",
  saturation: "vivid" | "pastel" | "muted",
  toneAxes: Tone,
  content: Content,
  description: string,
  fieldSources: Partial<Record<StyleField, FieldSource>>,
  confidence: Partial<Record<StyleField, number>> = {},
) {
  return { ownerType: "creator" as const, ownerId, palette, temperature, saturation, tone: tone(toneAxes), content, description, fieldSources, confidence };
}

const reel = (styles: Content["styles"], pace: Content["pace"], music: Content["music"], formats: Deliverable[] = ["reel-short-video", "story"]): Content => ({ formats, styles, pace, faceOnCamera: true, onScreenText: true, music });

export const STYLE_PROFILES = z.array(StyleProfile).parse([
  {
    ownerType: "business", ownerId: "bz-01",
    palette: ["#1F1F1F", "#F2F0EB", "#E4572E"], temperature: "neutral", saturation: "vivid",
    tone: tone([4, 4, 2, 4, 4, 5]),
    messages: {
      key: ["Perechi originale, verificate în magazin", "Sfaturi de mărime de la oameni care poartă ce vând", "Magazin local din Botoșani"],
      mustSay: ["Produse originale", "Magazinul e în Botoșani", "Codul de reducere al colaborării"],
      neverSay: ["Cel mai ieftin din oraș", "Replică sau „inspirat de”", "Stoc nelimitat"],
      cta: "Treceți pe la magazin sau scrieți-ne pe Instagram.",
    },
    content: reel(["raw-ugc", "story"], "fast", "trend", ["reel-short-video", "story", "post"]),
    description: "Magazin de cartier pentru sneakers originale. Vorbim relaxat, ca între prieteni, dar nu promitem ce nu avem pe raft.",
    fieldSources: { palette: "ai", temperature: "ai", saturation: "ai", tone: "confirmed", messages: "manual", content: "confirmed", description: "manual" },
    confidence: { palette: 0.82, temperature: 0.74, saturation: 0.7 },
  },
  creatorStyle("cr-01", ["#202020", "#EDEAE4", "#D9512C", "#5B7C99"], "neutral", "vivid", [4, 4, 2, 4, 4, 5], reel(["raw-ugc", "story"], "fast", "trend"), "Filmez pe stradă, cu lumină naturală. Arăt perechea de aproape, apoi cum se poartă.", { palette: "ai", tone: "confirmed", content: "manual", description: "manual", temperature: "ai", saturation: "ai" }, { palette: 0.86, temperature: 0.8, saturation: 0.77 }),
  creatorStyle("cr-02", ["#F4E9E1", "#2B2B2B", "#E86A92"], "warm", "pastel", [5, 4, 3, 5, 4, 5], reel(["aesthetic", "raw-ugc"], "fast", "trend"), "Combinații de ținute în oglindă și pe stradă, cu text scurt pe ecran.", { palette: "ai", temperature: "ai", saturation: "ai", tone: "ai", content: "confirmed", description: "manual" }, { palette: 0.79, tone: 0.66, temperature: 0.71, saturation: 0.73 }),
  creatorStyle("cr-03", ["#111111", "#F5F5F5", "#E4572E"], "neutral", "vivid", [5, 5, 3, 5, 5, 5], reel(["humor", "raw-ugc"], "fast", "trend"), "Clipuri rapide cu umor, filmate în oraș, pe muzică din trend.", { palette: "manual", tone: "manual", content: "manual", description: "manual" }),
  creatorStyle("cr-05", ["#0E1A2B", "#E9ECEF", "#3A86FF"], "cool", "vivid", [3, 3, 2, 3, 5, 5], reel(["tutorial", "story"], "fast", "trend"), "Testez încălțămintea la alergare și la sală; arăt date reale din antrenament.", { palette: "ai", tone: "confirmed", content: "confirmed", description: "manual", temperature: "ai" }, { palette: 0.74, temperature: 0.69 }),
  creatorStyle("cr-08", ["#FFFFFF", "#D8C3A5", "#E4572E", "#1F1F1F"], "warm", "muted", [4, 4, 3, 5, 3, 4], reel(["aesthetic", "tutorial"], "slow", "ambient", ["reel-short-video", "post", "story"]), "Ținute de facultate, filmate calm, cu accent pe detalii și buget mic.", { palette: "ai", temperature: "ai", saturation: "ai", tone: "ai", content: "manual", description: "manual" }, { palette: 0.81, temperature: 0.75, saturation: 0.7, tone: 0.62 }),
  creatorStyle("cr-09", ["#1A1A1A", "#FAFAFA", "#F4A261"], "warm", "vivid", [5, 4, 2, 5, 4, 5], reel(["raw-ugc"], "fast", "trend", ["reel-short-video", "ugc"]), "Unboxing-uri filmate pe birou, de aproape, cu sunetul cutiei și al șireturilor.", { palette: "ai", tone: "ai", content: "confirmed", description: "manual", temperature: "ai", saturation: "ai" }, { palette: 0.77, tone: 0.6, temperature: 0.72, saturation: 0.68 }),
  creatorStyle("cr-10", ["#F7EDE2", "#F5CAC3", "#84A59D"], "warm", "pastel", [2, 2, 3, 2, 2, 4], reel(["aesthetic", "tutorial"], "slow", "ambient", ["post", "reel-short-video", "story"]), "Rutine de îngrijire filmate în lumină caldă, explicate pas cu pas.", { palette: "manual", tone: "confirmed", content: "confirmed", description: "manual", temperature: "ai" }, { temperature: 0.83 }),
  creatorStyle("cr-11", ["#FFFFFF", "#2EC4B6", "#FF9F1C"], "warm", "vivid", [4, 4, 2, 4, 5, 5], reel(["tutorial", "raw-ugc"], "fast", "trend", ["reel-short-video", "ugc", "post"]), "Antrenamente scurte acasă și rețete rapide, cu numărătoare pe ecran.", { palette: "ai", temperature: "ai", saturation: "ai", tone: "confirmed", content: "confirmed", description: "manual" }, { palette: 0.84, temperature: 0.78, saturation: 0.8 }),
  creatorStyle("cr-18", ["#E9E3D5", "#B5838D", "#6D6875", "#3D405B"], "warm", "muted", [2, 3, 4, 2, 1, 3], reel(["aesthetic", "story"], "slow", "ambient", ["post", "reel-short-video"]), "Ilustrație și ceramică, filmate încet, cu mâinile la lucru și fără vorbe multe.", { palette: "manual", temperature: "manual", saturation: "manual", tone: "ai", content: "confirmed", description: "manual" }, { tone: 0.71 }),
  {
    ownerType: "videographer", ownerId: "vg-01",
    palette: ["#121212", "#F0EDE8", "#C84B31"], temperature: "neutral", saturation: "muted",
    tone: tone([3, 3, 2, 3, 4, 5]),
    content: { formats: ["video-shoot", "reel-short-video"], styles: ["cinematic-product"], pace: "fast", faceOnCamera: false, onScreenText: true, music: "trend" },
    description: "Produsul e vedeta: lumină dură, mișcări scurte de cameră, montaj pe ritm.",
    fieldSources: { palette: "ai", tone: "confirmed", content: "manual", description: "manual", temperature: "ai", saturation: "ai" },
    confidence: { palette: 0.8, temperature: 0.76, saturation: 0.72 },
  },
]);
