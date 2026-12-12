import { BUSINESS_INSIGHTS, DEMO_SEED as BASE, STYLE_PROFILES } from "../../demo/seed";
import type { SeedData } from "./seed";

/** The live demo seed (fictional, written by the demo worker) plus the module data the loader now takes. */
export const DEMO_SEED: SeedData = { ...BASE, styles: STYLE_PROFILES, insights: BUSINESS_INSIGHTS };
