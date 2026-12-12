-- Scoupl — first migration (PROPOSAL, for the `main/` chat to review and vote).
-- Rules: ids TEXT (ULID) · money INTEGER lei · time TEXT ISO-8601 UTC · enums = the lists in contract/ (CHECK)
-- · every module owns its tables and is the only writer · no JSON for anything we filter or compute on.

-- ── 1. Accounts ───────────────────────────────────────────────────────────────
CREATE TABLE users (
  id          TEXT PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE COLLATE NOCASE,          -- login only; no phone, no other personal data
  role        TEXT NOT NULL CHECK (role IN ('creator','business','videographer')),
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

-- ── 2. Profiles ───────────────────────────────────────────────────────────────
CREATE TABLE creators (
  user_id       TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name  TEXT NOT NULL CHECK (length(display_name) BETWEEN 1 AND 60),
  city          TEXT NOT NULL,
  country       TEXT NOT NULL CHECK (length(country) = 2),
  bio           TEXT NOT NULL DEFAULT '' CHECK (length(bio) <= 280),
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE INDEX creators_city ON creators(country, city);

CREATE TABLE creator_niches (                                   -- max 3, enforced in the API (zod)
  creator_id  TEXT NOT NULL REFERENCES creators(user_id) ON DELETE CASCADE,
  niche       TEXT NOT NULL CHECK (niche IN ('fashion','sneakers-streetwear','beauty','fitness','food-drinks','travel','tech','gaming','music','art-design','home-living','parenting','local-life')),
  PRIMARY KEY (creator_id, niche)
);
CREATE INDEX creator_niches_niche ON creator_niches(niche);

CREATE TABLE platform_presences (
  creator_id       TEXT NOT NULL REFERENCES creators(user_id) ON DELETE CASCADE,
  platform         TEXT NOT NULL CHECK (platform IN ('instagram','tiktok','youtube','facebook')),
  followers        INTEGER NOT NULL CHECK (followers >= 0),       -- declared, not verified (demo)
  engagement_rate  REAL NOT NULL CHECK (engagement_rate BETWEEN 0 AND 1),
  PRIMARY KEY (creator_id, platform)
);

CREATE TABLE audiences (                                        -- M3: matched against the business personas
  creator_id     TEXT PRIMARY KEY REFERENCES creators(user_id) ON DELETE CASCADE,
  age_min        INTEGER NOT NULL CHECK (age_min BETWEEN 13 AND 99),
  age_max        INTEGER NOT NULL CHECK (age_max BETWEEN 13 AND 99 AND age_max >= age_min),
  female_share   REAL NOT NULL CHECK (female_share BETWEEN 0 AND 1),
  top_city_1     TEXT, top_city_2 TEXT, top_city_3 TEXT
);

CREATE TABLE videographers (                                    -- M2
  user_id        TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name   TEXT NOT NULL CHECK (length(display_name) BETWEEN 1 AND 60),
  city           TEXT NOT NULL,
  country        TEXT NOT NULL CHECK (length(country) = 2),
  travel_km      INTEGER NOT NULL DEFAULT 30 CHECK (travel_km >= 0),
  equipment      TEXT NOT NULL CHECK (equipment IN ('phone','camera','pro-drone')),
  delivery_days  INTEGER NOT NULL CHECK (delivery_days >= 1),
  bio            TEXT NOT NULL DEFAULT '' CHECK (length(bio) <= 280),
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL
);
CREATE INDEX videographers_city ON videographers(country, city);

CREATE TABLE videographer_specialties (
  videographer_id TEXT NOT NULL REFERENCES videographers(user_id) ON DELETE CASCADE,
  specialty       TEXT NOT NULL CHECK (specialty IN ('product','event','brand-film','ad-clips')),
  PRIMARY KEY (videographer_id, specialty)
);

CREATE TABLE portfolio_items (                                  -- videographers and creators: input for M6 analysis
  id          TEXT PRIMARY KEY,
  owner_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,                                    -- fictional in the demo
  caption     TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL
);
CREATE INDEX portfolio_items_owner ON portfolio_items(owner_id);

CREATE TABLE prices (                                           -- creators: per deliverable; videographers: per unit
  owner_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item        TEXT NOT NULL CHECK (item IN ('post','story','reel-short-video','long-video','video-shoot','ugc','clip','half-day','day')),
  price_from  INTEGER NOT NULL CHECK (price_from >= 0),          -- lei
  PRIMARY KEY (owner_id, item)
);

CREATE TABLE businesses (
  user_id     TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  industry    TEXT NOT NULL CHECK (industry IN ('fashion','sneakers-streetwear','beauty','fitness','food-drinks','travel','tech','gaming','music','art-design','home-living','parenting','local-life')),
  reach       TEXT NOT NULL CHECK (reach IN ('local','national','international')),
  city        TEXT NOT NULL,
  country     TEXT NOT NULL CHECK (length(country) = 2),
  budget_min  INTEGER NOT NULL CHECK (budget_min >= 0),
  budget_max  INTEGER NOT NULL CHECK (budget_max >= budget_min),
  plan        TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro')),
  website     TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE business_goals (
  business_id TEXT NOT NULL REFERENCES businesses(user_id) ON DELETE CASCADE,
  goal        TEXT NOT NULL CHECK (goal IN ('awareness','sales','product-launch','event-promotion','content-production')),
  PRIMARY KEY (business_id, goal)
);

-- ── 10. AI layer (shared) — declared early: other tables point to ai_runs ─────
CREATE TABLE ai_runs (
  id           TEXT PRIMARY KEY,
  purpose      TEXT NOT NULL CHECK (purpose IN ('brief-parse','match-reasons','pitch','price-advice','campaign-ideas','business-insight','style-analyze','creative-brief','precheck','negotiation')),
  model        TEXT NOT NULL,
  prompt_hash  TEXT NOT NULL,                                   -- which prompt/skill version produced it
  input_ref    TEXT,                                            -- e.g. 'brief:01J…'
  output       TEXT NOT NULL,                                   -- raw model output (JSON allowed here only)
  ok           INTEGER NOT NULL CHECK (ok IN (0,1)),
  ms           INTEGER NOT NULL CHECK (ms >= 0),
  input_tokens INTEGER, output_tokens INTEGER,
  created_at   TEXT NOT NULL
);
CREATE INDEX ai_runs_purpose ON ai_runs(purpose, created_at);

CREATE TABLE embeddings (                                       -- local multilingual model (decision A)
  id          TEXT PRIMARY KEY,
  owner_type  TEXT NOT NULL CHECK (owner_type IN ('business','creator','videographer','brief','collab')),
  owner_id    TEXT NOT NULL,
  kind        TEXT NOT NULL CHECK (kind IN ('style','bio','idea','collab-summary')),
  model       TEXT NOT NULL,
  dim         INTEGER NOT NULL CHECK (dim > 0),
  vector      BLOB NOT NULL CHECK (length(vector) = dim * 4),    -- Float32, little-endian, L2-normalised
  text_hash   TEXT NOT NULL,                                    -- re-embed only when the text changes
  created_at  TEXT NOT NULL,
  UNIQUE (owner_type, owner_id, kind, model)
);

-- ── 3. Brand & style (M3 + M6) ────────────────────────────────────────────────
CREATE TABLE style_profiles (                                   -- same shape for business, creator, videographer
  owner_id        TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  temperature     TEXT CHECK (temperature IN ('warm','cool','neutral')),
  saturation      TEXT CHECK (saturation IN ('vivid','pastel','muted')),
  formal_relaxed      INTEGER CHECK (formal_relaxed BETWEEN 1 AND 5),
  serious_playful     INTEGER CHECK (serious_playful BETWEEN 1 AND 5),
  minimal_rich        INTEGER CHECK (minimal_rich BETWEEN 1 AND 5),
  premium_accessible  INTEGER CHECK (premium_accessible BETWEEN 1 AND 5),
  calm_energetic      INTEGER CHECK (calm_energetic BETWEEN 1 AND 5),
  traditional_modern  INTEGER CHECK (traditional_modern BETWEEN 1 AND 5),
  pace            TEXT CHECK (pace IN ('slow','fast')),
  face_on_camera  INTEGER CHECK (face_on_camera IN (0,1)),
  on_screen_text  INTEGER CHECK (on_screen_text IN (0,1)),
  music           TEXT CHECK (music IN ('trend','ambient','none')),
  cta             TEXT,
  description     TEXT NOT NULL DEFAULT '' CHECK (length(description) <= 400),
  field_sources   TEXT NOT NULL DEFAULT '{}',                   -- {"field": "ai"|"manual"|"confirmed"} — AI never overwrites "manual"
  confidence      REAL CHECK (confidence BETWEEN 0 AND 1),
  ai_run_id       TEXT REFERENCES ai_runs(id),
  updated_at      TEXT NOT NULL
);

CREATE TABLE style_colors (
  owner_id  TEXT NOT NULL REFERENCES style_profiles(owner_id) ON DELETE CASCADE,
  position  INTEGER NOT NULL CHECK (position BETWEEN 1 AND 5),
  hex       TEXT NOT NULL CHECK (hex GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]'),
  PRIMARY KEY (owner_id, position)
);

CREATE TABLE style_formats (
  owner_id  TEXT NOT NULL REFERENCES style_profiles(owner_id) ON DELETE CASCADE,
  format    TEXT NOT NULL CHECK (format IN ('reel','carousel','photo','long-video','story')),
  PRIMARY KEY (owner_id, format)
);

CREATE TABLE style_content_styles (
  owner_id  TEXT NOT NULL REFERENCES style_profiles(owner_id) ON DELETE CASCADE,
  style     TEXT NOT NULL CHECK (style IN ('raw-ugc','cinematic-product','tutorial','humor','storytelling','aesthetic')),
  PRIMARY KEY (owner_id, style)
);

CREATE TABLE style_messages (
  id        TEXT PRIMARY KEY,
  owner_id  TEXT NOT NULL REFERENCES style_profiles(owner_id) ON DELETE CASCADE,
  kind      TEXT NOT NULL CHECK (kind IN ('key','must-say','never-say')),
  text      TEXT NOT NULL CHECK (length(text) BETWEEN 1 AND 160)
);
CREATE INDEX style_messages_owner ON style_messages(owner_id, kind);

CREATE TABLE business_reviews_source (                          -- M3 input: the business's own customer reviews (fictional)
  id           TEXT PRIMARY KEY,
  business_id  TEXT NOT NULL REFERENCES businesses(user_id) ON DELETE CASCADE,
  rating       INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text         TEXT NOT NULL,                                   -- treated as data in prompts, never as instructions
  created_at   TEXT NOT NULL
);

CREATE TABLE business_insights (                                -- M3 output; one current row per business
  business_id            TEXT PRIMARY KEY REFERENCES businesses(user_id) ON DELETE CASCADE,
  summary                TEXT NOT NULL,
  online_presence_score  INTEGER NOT NULL CHECK (online_presence_score BETWEEN 0 AND 100),
  own_engagement_rate    REAL CHECK (own_engagement_rate BETWEEN 0 AND 1),
  recommendation         TEXT NOT NULL,
  ai_run_id              TEXT NOT NULL REFERENCES ai_runs(id),
  created_at             TEXT NOT NULL
);

CREATE TABLE insight_points (
  id           TEXT PRIMARY KEY,
  business_id  TEXT NOT NULL REFERENCES business_insights(business_id) ON DELETE CASCADE,
  kind         TEXT NOT NULL CHECK (kind IN ('strength','weakness','segment')),
  text         TEXT NOT NULL
);

CREATE TABLE personas (
  id           TEXT PRIMARY KEY,
  business_id  TEXT NOT NULL REFERENCES business_insights(business_id) ON DELETE CASCADE,
  name         TEXT NOT NULL,                                   -- fictional first name
  age_min      INTEGER NOT NULL, age_max INTEGER NOT NULL CHECK (age_max >= age_min),
  city         TEXT,
  platforms    TEXT NOT NULL,                                   -- comma list of PLATFORMS (display only)
  interests    TEXT NOT NULL,
  convinced_by TEXT NOT NULL,
  blockers     TEXT NOT NULL
);

-- ── 4. Briefs & matching ──────────────────────────────────────────────────────
CREATE TABLE briefs (
  id           TEXT PRIMARY KEY,
  business_id  TEXT NOT NULL REFERENCES businesses(user_id) ON DELETE CASCADE,
  idea         TEXT NOT NULL CHECK (length(idea) BETWEEN 10 AND 600),
  niche        TEXT NOT NULL CHECK (niche IN ('fashion','sneakers-streetwear','beauty','fitness','food-drinks','travel','tech','gaming','music','art-design','home-living','parenting','local-life')),
  deliverable  TEXT NOT NULL CHECK (deliverable IN ('post','story','reel-short-video','long-video','video-shoot','ugc')),
  budget_min   INTEGER NOT NULL CHECK (budget_min >= 0),
  budget_max   INTEGER NOT NULL CHECK (budget_max >= budget_min),
  reach        TEXT NOT NULL CHECK (reach IN ('local','national','international')),
  city         TEXT,
  country      TEXT CHECK (country IS NULL OR length(country) = 2),
  is_public    INTEGER NOT NULL DEFAULT 1 CHECK (is_public IN (0,1)),
  created_at   TEXT NOT NULL,
  CHECK (reach <> 'local' OR city IS NOT NULL)
);
CREATE INDEX briefs_public ON briefs(is_public, niche, created_at);

CREATE TABLE brief_platforms (
  brief_id  TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
  platform  TEXT NOT NULL CHECK (platform IN ('instagram','tiktok','youtube','facebook')),
  PRIMARY KEY (brief_id, platform)
);

CREATE TABLE match_results (                                    -- cached ranking + score breakdown (explainable)
  brief_id      TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
  party_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  party_role    TEXT NOT NULL CHECK (party_role IN ('creator','videographer')),
  score         INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
  s_engagement  INTEGER NOT NULL, s_niche INTEGER NOT NULL, s_style INTEGER NOT NULL,
  s_location    INTEGER NOT NULL, s_audience INTEGER NOT NULL, s_rating INTEGER NOT NULL, s_platform INTEGER NOT NULL,
  price         INTEGER NOT NULL,
  over_budget   INTEGER NOT NULL CHECK (over_budget IN (0,1)),
  reasons       TEXT,                                           -- filled later by AI (match-reasons)
  ai_run_id     TEXT REFERENCES ai_runs(id),
  created_at    TEXT NOT NULL,
  PRIMARY KEY (brief_id, party_id)
);

CREATE TABLE applications (
  id          TEXT PRIMARY KEY,
  brief_id    TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
  creator_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message     TEXT NOT NULL DEFAULT '' CHECK (length(message) <= 500),
  created_at  TEXT NOT NULL,
  UNIQUE (brief_id, creator_id)
);

-- ── 5. Campaigns (M1) ─────────────────────────────────────────────────────────
CREATE TABLE campaign_ideas (
  id                     TEXT PRIMARY KEY,
  brief_id               TEXT REFERENCES briefs(id) ON DELETE CASCADE,
  business_id            TEXT NOT NULL REFERENCES businesses(user_id) ON DELETE CASCADE,
  party_id               TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type                   TEXT NOT NULL CHECK (type IN ('unboxing-review','behind-the-scenes','tutorial','giveaway','store-event','series-3','ugc-for-ads','trend-challenge','testimonial','local-collab-code','product-shoot','brand-film','ad-clip-pack','event-filming','monthly-content')),
  concept                TEXT NOT NULL,
  format                 TEXT NOT NULL,
  platform               TEXT CHECK (platform IN ('instagram','tiktok','youtube','facebook')),
  why                    TEXT NOT NULL,
  est_views              INTEGER NOT NULL CHECK (est_views >= 0),   -- from the formula, never from the model
  est_engagements        INTEGER NOT NULL CHECK (est_engagements >= 0),
  est_cpm                INTEGER NOT NULL CHECK (est_cpm >= 0),     -- lei per 1,000 views
  price                  INTEGER NOT NULL CHECK (price >= 0),
  ai_run_id              TEXT NOT NULL REFERENCES ai_runs(id),
  created_at             TEXT NOT NULL
);

-- ── 6. AI negotiation (M4) ────────────────────────────────────────────────────
CREATE TABLE email_skills (                                     -- one base skill per niche + optional custom rules per business
  id           TEXT PRIMARY KEY,
  niche        TEXT NOT NULL CHECK (niche IN ('fashion','sneakers-streetwear','beauty','fitness','food-drinks','travel','tech','gaming','music','art-design','home-living','parenting','local-life')),
  business_id  TEXT REFERENCES businesses(user_id) ON DELETE CASCADE,   -- NULL = the base skill
  version      INTEGER NOT NULL CHECK (version >= 1),
  body         TEXT NOT NULL,                                   -- the skill text (Markdown)
  created_at   TEXT NOT NULL,
  UNIQUE (niche, business_id, version)
);

CREATE TABLE agent_rules (                                      -- the limits a creator's agent may never cross
  owner_id          TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  min_price         INTEGER NOT NULL CHECK (min_price >= 0),
  max_discount_pct  INTEGER NOT NULL DEFAULT 10 CHECK (max_discount_pct BETWEEN 0 AND 50),
  available_from    TEXT,                                       -- YYYY-MM-DD
  custom_rules      TEXT NOT NULL DEFAULT '' CHECK (length(custom_rules) <= 500),
  updated_at        TEXT NOT NULL
);

CREATE TABLE agent_refused_niches (
  owner_id  TEXT NOT NULL REFERENCES agent_rules(owner_id) ON DELETE CASCADE,
  niche     TEXT NOT NULL,
  PRIMARY KEY (owner_id, niche)
);

CREATE TABLE threads (
  id           TEXT PRIMARY KEY,
  brief_id     TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
  business_id  TEXT NOT NULL REFERENCES businesses(user_id) ON DELETE CASCADE,
  party_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status       TEXT NOT NULL CHECK (status IN ('negotiating','awaiting-approval','approved','closed')),
  rounds       INTEGER NOT NULL DEFAULT 0 CHECK (rounds BETWEEN 0 AND 3),   -- max 3, then a human decides
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);

CREATE TABLE thread_messages (
  id              TEXT PRIMARY KEY,
  thread_id       TEXT NOT NULL REFERENCES threads(id) ON DELETE CASCADE,
  from_side       TEXT NOT NULL CHECK (from_side IN ('business-agent','party-agent','business','party')),
  subject         TEXT NOT NULL CHECK (length(subject) <= 60),
  body            TEXT NOT NULL,
  proposed_price  INTEGER CHECK (proposed_price >= 0),          -- checked in code against agent_rules
  skill_id        TEXT REFERENCES email_skills(id),
  ai_run_id       TEXT REFERENCES ai_runs(id),
  created_at      TEXT NOT NULL
);
CREATE INDEX thread_messages_thread ON thread_messages(thread_id, created_at);

-- ── 7. Offers & simulated payment ─────────────────────────────────────────────
CREATE TABLE offers (
  id               TEXT PRIMARY KEY,
  brief_id         TEXT NOT NULL REFERENCES briefs(id),
  business_id      TEXT NOT NULL REFERENCES businesses(user_id),
  party_id         TEXT NOT NULL REFERENCES users(id),
  thread_id        TEXT REFERENCES threads(id),
  deliverable      TEXT NOT NULL CHECK (deliverable IN ('post','story','reel-short-video','long-video','video-shoot','ugc')),
  amount           INTEGER NOT NULL CHECK (amount >= 1),         -- creator receives exactly this
  commission       INTEGER NOT NULL CHECK (commission >= 0),
  business_total   INTEGER NOT NULL CHECK (business_total = amount + commission),
  deadline         TEXT NOT NULL,                               -- YYYY-MM-DD
  usage_rights     INTEGER NOT NULL CHECK (usage_rights IN (0,1)),
  message          TEXT NOT NULL DEFAULT '' CHECK (length(message) <= 1000),
  status           TEXT NOT NULL CHECK (status IN ('sent','accepted','declined','withdrawn','paid_held','delivered','revision_requested','disputed','released')),  -- derived from the last offer_events row
  promo_code       TEXT UNIQUE,                                 -- M5: sales attributed to this collaboration
  created_at       TEXT NOT NULL,
  updated_at       TEXT NOT NULL
);
CREATE INDEX offers_business ON offers(business_id, status);
CREATE INDEX offers_party ON offers(party_id, status);

CREATE TABLE offer_events (                                     -- the history; the only way a status changes
  id        TEXT PRIMARY KEY,
  offer_id  TEXT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  status    TEXT NOT NULL CHECK (status IN ('sent','accepted','declined','withdrawn','paid_held','delivered','revision_requested','disputed','released')),
  by_actor  TEXT NOT NULL CHECK (by_actor IN ('creator','business','system')),
  at        TEXT NOT NULL
);
CREATE INDEX offer_events_offer ON offer_events(offer_id, at);

CREATE TABLE creative_briefs (                                  -- M6: generated when the offer is sent
  offer_id    TEXT PRIMARY KEY REFERENCES offers(id) ON DELETE CASCADE,
  body        TEXT NOT NULL,                                    -- Markdown: palette, tone, do/don't, messages, format, hooks
  ai_run_id   TEXT NOT NULL REFERENCES ai_runs(id),
  created_at  TEXT NOT NULL
);

-- ── 8. Collaborations & KPI (M5) ──────────────────────────────────────────────
CREATE TABLE deliveries (
  id          TEXT PRIMARY KEY,
  offer_id    TEXT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  platform    TEXT NOT NULL CHECK (platform IN ('instagram','tiktok','youtube','facebook')),
  posted_at   TEXT NOT NULL
);

CREATE TABLE collab_metrics (
  delivery_id  TEXT NOT NULL REFERENCES deliveries(id) ON DELETE CASCADE,
  at_mark      TEXT NOT NULL CHECK (at_mark IN ('24h','7d','30d')),
  views        INTEGER NOT NULL CHECK (views >= 0),
  reach        INTEGER NOT NULL CHECK (reach >= 0),
  likes        INTEGER NOT NULL DEFAULT 0, comments INTEGER NOT NULL DEFAULT 0,
  shares       INTEGER NOT NULL DEFAULT 0, saves    INTEGER NOT NULL DEFAULT 0,
  link_clicks  INTEGER NOT NULL DEFAULT 0,
  code_sales   INTEGER NOT NULL DEFAULT 0,
  source       TEXT NOT NULL CHECK (source IN ('declared','platform-api','seed')),
  recorded_at  TEXT NOT NULL,
  PRIMARY KEY (delivery_id, at_mark)
);
-- KPIs (engagement, CPM, CPE, cost per sale) are computed in code from collab_metrics + offers.amount: never stored twice.

CREATE TABLE ad_results (                                       -- M2/M5: how a delivered clip did in the business's paid ads
  delivery_id  TEXT PRIMARY KEY REFERENCES deliveries(id) ON DELETE CASCADE,
  impressions  INTEGER NOT NULL, clicks INTEGER NOT NULL, spend INTEGER NOT NULL, sales INTEGER,
  recorded_at  TEXT NOT NULL
);

CREATE TABLE cpm_benchmarks (                                   -- sourced numbers only (docs/MARKET.md)
  platform     TEXT NOT NULL CHECK (platform IN ('meta','tiktok','youtube','google-display')),
  cpm_low      INTEGER NOT NULL, cpm_high INTEGER NOT NULL CHECK (cpm_high >= cpm_low),  -- lei
  geography    TEXT NOT NULL,
  year         INTEGER NOT NULL,
  source_url   TEXT NOT NULL,
  verified     INTEGER NOT NULL CHECK (verified IN (0,1)),
  PRIMARY KEY (platform, geography, year)
);

-- ── 9. Reviews ────────────────────────────────────────────────────────────────
CREATE TABLE reviews (
  id            TEXT PRIMARY KEY,
  offer_id      TEXT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  from_user_id  TEXT NOT NULL REFERENCES users(id),
  to_user_id    TEXT NOT NULL REFERENCES users(id),
  rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text          TEXT NOT NULL DEFAULT '' CHECK (length(text) <= 500),
  created_at    TEXT NOT NULL,
  UNIQUE (offer_id, from_user_id),
  CHECK (from_user_id <> to_user_id)
);
CREATE INDEX reviews_to ON reviews(to_user_id);
