/**
 * M10 — connector fixtures. FICTIONAL demo data for bz-01 "Pasul Sneakers" (Botoșani), shaped like the documented API
 * responses so the real connector (owner's OAuth, read only) can replace them without touching the analysis:
 *   Google Business Profile  accounts/{a}/locations/{l}/reviews
 *   Meta Marketing API       act_{id}/insights?level=campaign&breakdowns=region   (numbers come back as strings)
 *   Meta Ad Library          ads_archive (EU fields: eu_total_reach, target_*)
 *   Instagram Graph API      {ig-user-id}?fields=… and /insights (follower_demographics by city)
 * No real people, pages or ids. Reviewer names are invented first names + an initial. Nothing here is fetched.
 */

export type FixtureEnvelope<C extends string, R> = { source: "demo-fixture"; connector: C; businessId: string; fetchedAt: string; response: R };

// ── Google Business Profile ─────────────────────────────────────────────────────
export type StarRating = "ONE" | "TWO" | "THREE" | "FOUR" | "FIVE";
export type GbpReview = {
  name: string;
  reviewId: string;
  reviewer: { displayName: string; isAnonymous: boolean };
  starRating: StarRating;
  comment?: string;
  createTime: string;
  updateTime: string;
  reviewReply?: { comment: string; updateTime: string };
};
export type GbpReviewsResponse = { reviews: GbpReview[]; averageRating: number; totalReviewCount: number; nextPageToken?: string };

const review = (n: number, who: string, stars: StarRating, comment: string, day: string, reply?: string): GbpReview => ({
  name: `accounts/demo-0001/locations/demo-0001/reviews/demo-r${n}`,
  reviewId: `demo-r${n}`,
  reviewer: { displayName: who, isAnonymous: false },
  starRating: stars,
  comment,
  createTime: `${day}T12:00:00Z`,
  updateTime: `${day}T12:00:00Z`,
  ...(reply ? { reviewReply: { comment: reply, updateTime: `${day}T18:00:00Z` } } : {}),
});

export const GBP_REVIEWS: FixtureEnvelope<"google-business-profile", GbpReviewsResponse> = {
  source: "demo-fixture",
  connector: "google-business-profile",
  businessId: "bz-01",
  fetchedAt: "2026-12-12T08:00:00Z",
  response: {
    reviews: [
      review(1, "Andrei M.", "FIVE", "Personal foarte amabil, m-au ajutat să găsesc mărimea potrivită.", "2026-11-28", "Mulțumim, te mai așteptăm!"),
      review(2, "Ioana P.", "FIVE", "Modele noi în fiecare lună și prețuri corecte pentru Botoșani.", "2026-11-20"),
      review(3, "Radu T.", "TWO", "Nu aveau mărimea mea la modelul din vitrină, am așteptat două săptămâni.", "2026-11-15", "Ne pare rău, am mărit stocul pe mărimile mari."),
      review(4, "Bianca S.", "FOUR", "Calitate bună, dar livrarea la comanda online a durat 5 zile.", "2026-11-09"),
      review(5, "Mihai C.", "FIVE", "Au curățat gratuit perechea veche, foarte amabili.", "2026-10-30"),
      review(6, "Elena D.", "ONE", "Retur complicat, a durat mult până mi-au dat banii.", "2026-10-22"),
      review(7, "Cristi V.", "FIVE", "Cel mai bun magazin de sneakers din oraș, calitate și prețuri bune.", "2026-10-14"),
      review(8, "Larisa N.", "FOUR", "Mi-ar plăcea mai multe mărimi mici la modelele pentru fete.", "2026-10-03"),
    ],
    averageRating: 3.875,
    totalReviewCount: 8,
  },
};

// ── Meta Marketing API: campaign insights by region ─────────────────────────────
export type MetaAction = { action_type: string; value: string };
export type MetaInsightRow = {
  campaign_name: string;
  region: string;
  impressions: string;
  reach: string;
  spend: string;
  cpm: string;
  ctr: string;
  actions?: MetaAction[];
  date_start: string;
  date_stop: string;
};
export type MetaInsightsResponse = { data: MetaInsightRow[]; paging: { cursors: { before: string; after: string } } };

const row = (region: string, impressions: number, reach: number, spend: number, clicks: number, purchases: number): MetaInsightRow => ({
  campaign_name: "Toamnă — sneakers (demo)",
  region,
  impressions: String(impressions),
  reach: String(reach),
  spend: spend.toFixed(2),
  cpm: ((spend / impressions) * 1000).toFixed(2),
  ctr: ((clicks / impressions) * 100).toFixed(2),
  actions: [
    { action_type: "link_click", value: String(clicks) },
    { action_type: "purchase", value: String(purchases) },
  ],
  date_start: "2026-11-01",
  date_stop: "2026-11-30",
});

export const META_INSIGHTS: FixtureEnvelope<"meta-marketing", MetaInsightsResponse> = {
  source: "demo-fixture",
  connector: "meta-marketing",
  businessId: "bz-01",
  fetchedAt: "2026-12-12T08:00:00Z",
  response: {
    data: [
      row("Botoșani County", 41_000, 18_500, 820, 615, 9),
      row("Iași County", 22_000, 11_200, 520, 260, 3),
      row("Neamț County", 9_500, 5_100, 190, 120, 2),
      row("Bucharest", 30_000, 16_800, 900, 240, 1),
    ],
    paging: { cursors: { before: "demo-before", after: "demo-after" } },
  },
};

// ── Meta Ad Library (EU transparency fields) ────────────────────────────────────
export type AdLibraryAd = {
  id: string;
  page_id: string;
  page_name: string;
  ad_delivery_start_time: string;
  ad_delivery_stop_time?: string;
  ad_creative_bodies: string[];
  publisher_platforms: ("facebook" | "instagram" | "messenger" | "audience_network")[];
  eu_total_reach: number;
  target_ages: [string, string];
  target_gender: "All" | "Men" | "Women";
  target_locations: { name: string; type: "city" | "region" | "country"; excluded: boolean }[];
};
export type AdLibraryResponse = { data: AdLibraryAd[] };

export const AD_LIBRARY: FixtureEnvelope<"meta-ad-library", AdLibraryResponse> = {
  source: "demo-fixture",
  connector: "meta-ad-library",
  businessId: "bz-01",
  fetchedAt: "2026-12-12T08:00:00Z",
  response: {
    data: [
      { id: "demo-ad-1", page_id: "demo-page-0001", page_name: "Pasul Sneakers (demo)", ad_delivery_start_time: "2026-11-01", ad_creative_bodies: ["Colecția de iarnă a ajuns în Botoșani."], publisher_platforms: ["facebook", "instagram"], eu_total_reach: 21_400, target_ages: ["18", "34"], target_gender: "All", target_locations: [{ name: "Botoșani", type: "city", excluded: false }, { name: "Iași", type: "city", excluded: false }] },
      { id: "demo-ad-2", page_id: "demo-page-0001", page_name: "Pasul Sneakers (demo)", ad_delivery_start_time: "2026-11-01", ad_creative_bodies: ["Livrare în toată țara."], publisher_platforms: ["instagram"], eu_total_reach: 16_800, target_ages: ["18", "44"], target_gender: "All", target_locations: [{ name: "Romania", type: "country", excluded: false }] },
      { id: "demo-ad-3", page_id: "demo-page-0001", page_name: "Pasul Sneakers (demo)", ad_delivery_start_time: "2026-09-10", ad_delivery_stop_time: "2026-10-10", ad_creative_bodies: ["Reduceri de toamnă."], publisher_platforms: ["facebook"], eu_total_reach: 9_300, target_ages: ["25", "54"], target_gender: "All", target_locations: [{ name: "Botoșani", type: "city", excluded: false }] },
    ],
  },
};

// ── Instagram Graph API ─────────────────────────────────────────────────────────
export type IgAccount = { id: string; username: string; followers_count: number; media_count: number };
export type IgInsight =
  | { name: "reach"; period: "day"; values: { value: number; end_time: string }[]; title: string; id: string }
  | {
      name: "follower_demographics";
      period: "lifetime";
      total_value: { breakdowns: { dimension_keys: ["city"]; results: { dimension_values: [string]; value: number }[] }[] };
      title: string;
      id: string;
    };
export type IgResponse = { account: IgAccount; insights: { data: IgInsight[] } };

export const INSTAGRAM: FixtureEnvelope<"instagram", IgResponse> = {
  source: "demo-fixture",
  connector: "instagram",
  businessId: "bz-01",
  fetchedAt: "2026-12-12T08:00:00Z",
  response: {
    account: { id: "demo-ig-0001", username: "pasul.sneakers.demo", followers_count: 6_400, media_count: 212 },
    insights: {
      data: [
        { name: "reach", period: "day", title: "Reach", id: "demo-ig-0001/insights/reach/day", values: [{ value: 410, end_time: "2026-12-10T08:00:00Z" }, { value: 385, end_time: "2026-12-11T08:00:00Z" }] },
        {
          name: "follower_demographics",
          period: "lifetime",
          title: "Follower demographics",
          id: "demo-ig-0001/insights/follower_demographics/lifetime",
          total_value: {
            breakdowns: [
              {
                dimension_keys: ["city"],
                results: [
                  { dimension_values: ["Botoșani, Botoșani County"], value: 3_150 },
                  { dimension_values: ["Iași, Iași County"], value: 960 },
                  { dimension_values: ["Dorohoi, Botoșani County"], value: 520 },
                  { dimension_values: ["Piatra Neamț, Neamț County"], value: 410 },
                  { dimension_values: ["Bucharest, Bucharest"], value: 290 },
                ],
              },
            ],
          },
        },
      ],
    },
  },
};
