import type { SeedData } from "./seed";
import { FIXTURE_SEED } from "./seed.fixture";

/** The data `POST /api/demo/reset` loads. Switches to `demo/seed.ts` once the demo worker's file is in main. */
export const DEMO_SEED: SeedData = FIXTURE_SEED;
