import { describe, expect, it } from "vitest";
import type { StyleProfile } from "@contract/style";
import { deltaE } from "./color";
import { styleFit } from "./fit";

const brand: StyleProfile = {
  ownerType: "business", ownerId: "b", palette: ["#1F1F1F", "#F2F0EB", "#E4572E"], temperature: "neutral", saturation: "vivid",
  tone: { formalRelaxed: 4, seriousPlayful: 4, minimalRich: 2, premiumAccessible: 4, calmEnergetic: 4, traditionalModern: 5 },
  content: { formats: ["reel-short-video", "story"], styles: ["raw-ugc", "humor"], pace: "fast", faceOnCamera: true, onScreenText: true, music: "trend" },
  fieldSources: {}, confidence: {},
};

describe("style fit (M6)", () => {
  it("ΔE is 0 for the same colour and large for black vs white", () => {
    expect(deltaE("#E4572E", "#E4572E")).toBe(0);
    expect(deltaE("#000000", "#FFFFFF")).toBeGreaterThan(99);
  });

  it("an identical style scores 100 with reasons from the fields", () => {
    const fit = styleFit(brand, { ...brand, ownerType: "creator", ownerId: "c" });
    expect(fit?.score).toBe(100);
    expect(fit?.reasons).toContain("Paletă de culori apropiată de a brandului");
    expect(fit?.risk).toBeUndefined();
  });

  it("an opposite style scores low and names a risk", () => {
    const opposite: StyleProfile = {
      ...brand, ownerType: "creator", ownerId: "c", palette: ["#A8D8EA", "#FFFFD2", "#AA96DA"], temperature: "cool", saturation: "pastel",
      tone: { formalRelaxed: 1, seriousPlayful: 1, minimalRich: 5, premiumAccessible: 1, calmEnergetic: 1, traditionalModern: 1 },
      content: { formats: ["long-video"], styles: ["cinematic-product"], pace: "slow", faceOnCamera: false, onScreenText: false, music: "ambient" },
    };
    const fit = styleFit(brand, opposite);
    expect(fit?.score).toBeLessThan(30);
    expect(fit?.risk).toBeDefined();
  });

  it("missing profile → no fit (left out of the score)", () => {
    expect(styleFit(brand, undefined)).toBeUndefined();
  });
});
