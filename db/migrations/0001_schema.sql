-- Scoupl — schema v1. Owner: `api`. Shapes and enum lists come from contract/ (CHECK lists are tested against it:
-- src/api/schema.test.ts). Rules: text ids · lei as INTEGER · times as ISO-8601 UTC TEXT · JSON only for raw AI output
-- and field_sources/confidence · offer status changes only through offer_events · every AI text points to ai_runs.
-- All profile ids (creator, artist, videographer, business, event) share one id space (random UUIDs). The paying side
-- (`business_id`: business or event) and the delivering side (`creator_id`: creator, artist, videographer or event)
-- are polymorphic, so they carry no FK; the API resolves which table a profile id belongs to (src/api/profiles).

-- ── 1. Accounts ──────────────────────────────────────────────────────────────
CREATE TABLE users (
  id          TEXT PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE COLLATE NOCASE,
  role        TEXT NOT NULL CHECK (role IN ('creator','artist','videographer','business','event')),
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE sessions (
  token_hash  TEXT PRIMARY KEY,                      -- sha256 of the cookie value; the raw token is never stored
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TEXT NOT NULL,
  expires_at  TEXT NOT NULL
);
CREATE INDEX sessions_user ON sessions(user_id);

-- ── 2. Profiles ──────────────────────────────────────────────────────────────
CREATE TABLE creators (
  id                    TEXT PRIMARY KEY,
  user_id               TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  display_name          TEXT NOT NULL CHECK (length(display_name) BETWEEN 1 AND 60),
  city                  TEXT NOT NULL,
  country               TEXT NOT NULL CHECK (length(country) = 2),
  bio                   TEXT NOT NULL DEFAULT '' CHECK (length(bio) <= 280),
  audience_age_range    TEXT CHECK (audience_age_range IN ('13-17','18-24','25-34','35-44','45-54','55+')),
  audience_women_share  REAL CHECK (audience_women_share BETWEEN 0 AND 1),
  audience_city_1       TEXT,
  audience_city_2       TEXT,
  audience_city_3       TEXT,
  created_at            TEXT NOT NULL,
  updated_at            TEXT NOT NULL
);
CREATE INDEX creators_city ON creators(country, city);

CREATE TABLE creator_niches (
  creator_id  TEXT NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  niche       TEXT NOT NULL CHECK (niche IN ('fashion','sneakers-streetwear','beauty','fitness','food-drinks','travel','tech','gaming','music','art-design','home-living','parenting','local-life')),
  position    INTEGER NOT NULL CHECK (position BETWEEN 1 AND 3),
  PRIMARY KEY (creator_id, niche)
);
CREATE INDEX creator_niches_niche ON creator_niches(niche);

CREATE TABLE platform_presences (
  creator_id       TEXT NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  platform         TEXT NOT NULL CHECK (platform IN ('instagram','tiktok','youtube','facebook')),
  followers        INTEGER NOT NULL CHECK (followers >= 0),            -- declared, not verified (demo)
  engagement_rate  REAL NOT NULL CHECK (engagement_rate BETWEEN 0 AND 1),
  PRIMARY KEY (creator_id, platform)
);
CREATE INDEX platform_presences_platform ON platform_presences(platform);

CREATE TABLE creator_prices (
  creator_id   TEXT NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  deliverable  TEXT NOT NULL CHECK (deliverable IN ('post','story','reel-short-video','long-video','video-shoot','ugc','live-set','product-placement','jingle-license','appearance')),
  price_from   INTEGER NOT NULL CHECK (price_from >= 0),
  PRIMARY KEY (creator_id, deliverable)
);
CREATE INDEX creator_prices_deliverable ON creator_prices(deliverable);

CREATE TABLE videographers (
  id                TEXT PRIMARY KEY,
  user_id           TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  display_name      TEXT NOT NULL CHECK (length(display_name) BETWEEN 1 AND 60),
  city              TEXT NOT NULL,
  country           TEXT NOT NULL CHECK (length(country) = 2),
  travel_radius_km  INTEGER NOT NULL CHECK (travel_radius_km BETWEEN 0 AND 1000),
  equipment         TEXT NOT NULL CHECK (equipment IN ('phone','camera','pro-drone')),
  price_per_clip    INTEGER NOT NULL CHECK (price_per_clip >= 0),
  price_half_day    INTEGER NOT NULL CHECK (price_half_day >= 0),
  price_full_day    INTEGER NOT NULL CHECK (price_full_day >= 0),
  delivery_days     INTEGER NOT NULL CHECK (delivery_days BETWEEN 1 AND 60),
  bio               TEXT NOT NULL DEFAULT '' CHECK (length(bio) <= 280),
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL
);
CREATE INDEX videographers_city ON videographers(country, city);

CREATE TABLE videographer_specialties (
  videographer_id  TEXT NOT NULL REFERENCES videographers(id) ON DELETE CASCADE,
  specialty        TEXT NOT NULL CHECK (specialty IN ('product','event','brand-film','ad-clips')),
  PRIMARY KEY (videographer_id, specialty)
);

CREATE TABLE videographer_niches (
  videographer_id  TEXT NOT NULL REFERENCES videographers(id) ON DELETE CASCADE,
  niche            TEXT NOT NULL CHECK (niche IN ('fashion','sneakers-streetwear','beauty','fitness','food-drinks','travel','tech','gaming','music','art-design','home-living','parenting','local-life')),
  PRIMARY KEY (videographer_id, niche)
);

CREATE TABLE portfolio_clips (
  videographer_id  TEXT NOT NULL REFERENCES videographers(id) ON DELETE CASCADE,
  position         INTEGER NOT NULL CHECK (position BETWEEN 1 AND 3),
  title            TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 80),
  url              TEXT NOT NULL,                                       -- fictional in the demo
  PRIMARY KEY (videographer_id, position)
);

CREATE TABLE businesses (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  industry    TEXT NOT NULL CHECK (industry IN ('fashion','sneakers-streetwear','beauty','fitness','food-drinks','travel','tech','gaming','music','art-design','home-living','parenting','local-life')),
  reach       TEXT NOT NULL CHECK (reach IN ('local','national','international')),
  city        TEXT NOT NULL,
  country     TEXT NOT NULL CHECK (length(country) = 2),
  budget_min  INTEGER NOT NULL CHECK (budget_min >= 0),
  budget_max  INTEGER NOT NULL CHECK (budget_max >= budget_min),
  plan        TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro')),
  website     TEXT,                                                    -- the only target of /api/track redirects
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX businesses_city ON businesses(country, city);

CREATE TABLE business_goals (
  business_id  TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  goal         TEXT NOT NULL CHECK (goal IN ('awareness','sales','product-launch','event-promotion','content-production')),
  PRIMARY KEY (business_id, goal)
);

-- ── 10. Shared AI layer (declared early: other tables point here) ────────────
CREATE TABLE ai_runs (
  id           TEXT PRIMARY KEY,
  prompt_id    TEXT NOT NULL,                                          -- e.g. 'brief-parse@1'
  model        TEXT NOT NULL,
  input_ref    TEXT,                                                   -- e.g. 'brief:<id>'
  input_hash   TEXT NOT NULL,                                          -- sha256 of the prompt: the recording key
  source       TEXT NOT NULL CHECK (source IN ('ai','recorded','rule')),  -- who answered (Plan B, round 17)
  reason       TEXT,                                                   -- why the live call was not used
  duration_ms  INTEGER NOT NULL CHECK (duration_ms >= 0),
  output       TEXT,                                                   -- raw model output (JSON allowed here)
  created_at   TEXT NOT NULL
);
CREATE INDEX ai_runs_prompt ON ai_runs(prompt_id, created_at);

-- ── 4. Briefs & matching ─────────────────────────────────────────────────────
CREATE TABLE briefs (
  id           TEXT PRIMARY KEY,
  business_id  TEXT NOT NULL,                                         -- business or event (the paying side)
  idea         TEXT NOT NULL CHECK (length(idea) BETWEEN 10 AND 600),
  niche        TEXT NOT NULL CHECK (niche IN ('fashion','sneakers-streetwear','beauty','fitness','food-drinks','travel','tech','gaming','music','art-design','home-living','parenting','local-life')),
  budget_min   INTEGER NOT NULL CHECK (budget_min >= 0),
  budget_max   INTEGER NOT NULL CHECK (budget_max >= budget_min),
  reach        TEXT NOT NULL CHECK (reach IN ('local','national','international')),
  city         TEXT,
  country      TEXT CHECK (country IS NULL OR length(country) = 2),
  is_public    INTEGER NOT NULL DEFAULT 1 CHECK (is_public IN (0,1)),
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL,
  CHECK (reach <> 'local' OR city IS NOT NULL)
);
CREATE INDEX briefs_business ON briefs(business_id, created_at);
CREATE INDEX briefs_public ON briefs(is_public, niche, created_at);

CREATE TABLE brief_deliverables (
  brief_id     TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
  deliverable  TEXT NOT NULL CHECK (deliverable IN ('post','story','reel-short-video','long-video','video-shoot','ugc','live-set','product-placement','jingle-license','appearance')),
  position     INTEGER NOT NULL CHECK (position BETWEEN 1 AND 4),
  PRIMARY KEY (brief_id, deliverable)
);
CREATE INDEX brief_deliverables_deliverable ON brief_deliverables(deliverable);

CREATE TABLE brief_seeking (
  brief_id  TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
  role      TEXT NOT NULL CHECK (role IN ('creator','artist','videographer','event')),
  PRIMARY KEY (brief_id, role)
);

CREATE TABLE brief_platforms (
  brief_id  TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
  platform  TEXT NOT NULL CHECK (platform IN ('instagram','tiktok','youtube','facebook')),
  PRIMARY KEY (brief_id, platform)
);

CREATE TABLE applications (
  id          TEXT PRIMARY KEY,
  brief_id    TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
  creator_id  TEXT NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  message     TEXT NOT NULL DEFAULT '' CHECK (length(message) <= 500),
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  UNIQUE (brief_id, creator_id)
);

CREATE TABLE pitches (                                                   -- AI pitch, cached per brief × party
  brief_id    TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
  creator_id  TEXT NOT NULL,                                          -- any party
  subject     TEXT NOT NULL,
  body        TEXT NOT NULL,
  ai_run_id   TEXT NOT NULL REFERENCES ai_runs(id),
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  PRIMARY KEY (brief_id, creator_id)
);

-- ── 7. Offers & simulated payment ────────────────────────────────────────────
CREATE TABLE campaigns (                                                 -- one brief, 2–5 offers (one per creator)
  id           TEXT PRIMARY KEY,
  brief_id     TEXT NOT NULL REFERENCES briefs(id),
  business_id  TEXT NOT NULL,                                         -- business or event
  name         TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  budget_lei   INTEGER NOT NULL CHECK (budget_lei >= 0),
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);

CREATE TABLE campaign_allocations (
  campaign_id  TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  position     INTEGER NOT NULL CHECK (position BETWEEN 1 AND 5),
  creator_id   TEXT NOT NULL,
  deliverable  TEXT NOT NULL CHECK (deliverable IN ('post','story','reel-short-video','long-video','video-shoot','ugc','live-set','product-placement','jingle-license','appearance')),
  amount_lei   INTEGER NOT NULL CHECK (amount_lei >= 1),
  source       TEXT NOT NULL CHECK (source IN ('ai','manual')),
  PRIMARY KEY (campaign_id, position),
  UNIQUE (campaign_id, creator_id)
);

CREATE TABLE offers (
  id              TEXT PRIMARY KEY,
  brief_id        TEXT NOT NULL REFERENCES briefs(id),
  business_id     TEXT NOT NULL,                                       -- the paying side: business or event
  creator_id      TEXT NOT NULL,                                       -- the delivering side
  campaign_id     TEXT REFERENCES campaigns(id),
  deliverable     TEXT NOT NULL CHECK (deliverable IN ('post','story','reel-short-video','long-video','video-shoot','ugc','live-set','product-placement','jingle-license','appearance')),
  amount          INTEGER NOT NULL CHECK (amount >= 1),                -- the creator receives exactly this
  commission      INTEGER NOT NULL CHECK (commission >= 0),
  business_total  INTEGER NOT NULL CHECK (business_total = amount + commission),
  deadline        TEXT NOT NULL,                                       -- YYYY-MM-DD
  usage_rights    INTEGER NOT NULL CHECK (usage_rights IN (0,1)),
  message         TEXT NOT NULL DEFAULT '' CHECK (length(message) <= 1000),
  status          TEXT NOT NULL CHECK (status IN ('sent','accepted','declined','withdrawn','paid_held','delivered','revision_requested','disputed','released')),
  discount_code   TEXT UNIQUE,
  tracking_slug   TEXT UNIQUE,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);
CREATE INDEX offers_business ON offers(business_id, status);
CREATE INDEX offers_creator ON offers(creator_id, status);
CREATE INDEX offers_campaign ON offers(campaign_id);

CREATE TABLE offer_events (                                              -- the history; offers.status mirrors the last row
  id        TEXT PRIMARY KEY,
  offer_id  TEXT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  status    TEXT NOT NULL CHECK (status IN ('sent','accepted','declined','withdrawn','paid_held','delivered','revision_requested','disputed','released')),
  by_actor  TEXT NOT NULL CHECK (by_actor IN ('creator','business','system')),
  at        TEXT NOT NULL
);
CREATE INDEX offer_events_offer ON offer_events(offer_id, at);

CREATE TABLE tracking_clicks (
  id        TEXT PRIMARY KEY,
  offer_id  TEXT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  at        TEXT NOT NULL
);
CREATE INDEX tracking_clicks_offer ON tracking_clicks(offer_id);

-- ── 9. Reviews ───────────────────────────────────────────────────────────────
CREATE TABLE reviews (
  id            TEXT PRIMARY KEY,
  offer_id      TEXT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  from_user_id  TEXT NOT NULL REFERENCES users(id),
  to_user_id    TEXT NOT NULL REFERENCES users(id),
  rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text          TEXT NOT NULL DEFAULT '' CHECK (length(text) <= 500),
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  UNIQUE (offer_id, from_user_id),
  CHECK (from_user_id <> to_user_id)
);
CREATE INDEX reviews_to ON reviews(to_user_id);
