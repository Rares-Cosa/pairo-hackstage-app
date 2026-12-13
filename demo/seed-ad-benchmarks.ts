/**
 * FICTIONAL demo data — invented averages, not measurements (hackathon rule: fictional data only).
 * What a Meta ad would cost a business in each industry, so /creatori can put a creator next to it.
 * Anchored on the one sourced figure in docs/MARKET.md (Meta ads in Romania ~27 lei per 1,000), then varied per industry.
 * The UI always labels these as "Date fictive (demo)".
 */
import type { Niche } from "../contract/domain";

export type AdBenchmark = {
  /** Lei per 1,000 ad impressions. */
  cpmLei: number;
  /** Share of people who react to the ad (like, comment, save, share). */
  engagementRate: number;
  /** Lei per sale bought through ads. */
  costPerSaleLei: number;
};

export const AD_BENCHMARKS: Record<Niche, AdBenchmark> = {
  fashion: { cpmLei: 26, engagementRate: 0.016, costPerSaleLei: 140 },
  "sneakers-streetwear": { cpmLei: 28, engagementRate: 0.015, costPerSaleLei: 165 },
  beauty: { cpmLei: 31, engagementRate: 0.018, costPerSaleLei: 120 },
  fitness: { cpmLei: 27, engagementRate: 0.017, costPerSaleLei: 150 },
  "food-drinks": { cpmLei: 22, engagementRate: 0.014, costPerSaleLei: 60 },
  travel: { cpmLei: 29, engagementRate: 0.013, costPerSaleLei: 210 },
  tech: { cpmLei: 34, engagementRate: 0.011, costPerSaleLei: 230 },
  gaming: { cpmLei: 24, engagementRate: 0.019, costPerSaleLei: 110 },
  music: { cpmLei: 21, engagementRate: 0.02, costPerSaleLei: 90 },
  "art-design": { cpmLei: 25, engagementRate: 0.015, costPerSaleLei: 175 },
  "home-living": { cpmLei: 27, engagementRate: 0.012, costPerSaleLei: 190 },
  parenting: { cpmLei: 30, engagementRate: 0.016, costPerSaleLei: 130 },
  "local-life": { cpmLei: 20, engagementRate: 0.014, costPerSaleLei: 70 },
};
