-- Scoupl — module tables (M1, M3, M4, M5, M6). Owner: `api`. CHECK lists tested against contract/ (src/api/schema.test.ts).
-- Style/idea/thread owners can be a creator, a videographer or a business (one id space), so no FK on owner ids.

-- ── 3. Brand & style (M6) ────────────────────────────────────────────────────
CREATE TABLE style_profiles (
  owner_type          TEXT NOT NULL CHECK (owner_type IN ('business','creator','videographer')),
  owner_id            TEXT NOT NULL,
  temperature         TEXT CHECK (temperature IN ('warm','cool','neutral')),
  saturation          TEXT CHECK (saturation IN ('vivid','pastel','muted')),
  formal_relaxed      INTEGER CHECK (formal_relaxed BETWEEN 1 AND 5),
  serious_playful     INTEGER CHECK (serious_playful BETWEEN 1 AND 5),
  minimal_rich        INTEGER CHECK (minimal_rich BETWEEN 1 AND 5),
  premium_accessible  INTEGER CHECK (premium_accessible BETWEEN 1 AND 5),
  calm_energetic      INTEGER CHECK (calm_energetic BETWEEN 1 AND 5),
  traditional_modern  INTEGER CHECK (traditional_modern BETWEEN 1 AND 5),
  has_messages        INTEGER NOT NULL DEFAULT 0 CHECK (has_messages IN (0,1)),
  cta                 TEXT CHECK (cta IS NULL OR length(cta) <= 120),
  has_content         INTEGER NOT NULL DEFAULT 0 CHECK (has_content IN (0,1)),
  pace                TEXT CHECK (pace IN ('slow','fast')),
  face_on_camera      INTEGER CHECK (face_on_camera IN (0,1)),
  on_screen_text      INTEGER CHECK (on_screen_text IN (0,1)),
  music               TEXT CHECK (music IN ('trend','ambient','none')),
  description         TEXT CHECK (description IS NULL OR length(description) <= 400),
  field_sources       TEXT NOT NULL DEFAULT '{}',                       -- {field: ai|manual|confirmed}; AI never overwrites manual
  confidence          TEXT NOT NULL DEFAULT '{}',                       -- {field: 0–1}
  created_at          TEXT NOT NULL,
  updated_at          TEXT NOT NULL,
  PRIMARY KEY (owner_type, owner_id)
);

CREATE TABLE style_colors (
  owner_type  TEXT NOT NULL,
  owner_id    TEXT NOT NULL,
  position    INTEGER NOT NULL CHECK (position BETWEEN 1 AND 5),
  hex         TEXT NOT NULL CHECK (hex GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]'),
  PRIMARY KEY (owner_type, owner_id, position),
  FOREIGN KEY (owner_type, owner_id) REFERENCES style_profiles(owner_type, owner_id) ON DELETE CASCADE
);

CREATE TABLE style_formats (
  owner_type  TEXT NOT NULL,
  owner_id    TEXT NOT NULL,
  format      TEXT NOT NULL CHECK (format IN ('post','story','reel-short-video','long-video','video-shoot','ugc','live-set','product-placement','jingle-license','appearance')),
  PRIMARY KEY (owner_type, owner_id, format),
  FOREIGN KEY (owner_type, owner_id) REFERENCES style_profiles(owner_type, owner_id) ON DELETE CASCADE
);

CREATE TABLE style_content_styles (
  owner_type  TEXT NOT NULL,
  owner_id    TEXT NOT NULL,
  style       TEXT NOT NULL CHECK (style IN ('raw-ugc','cinematic-product','tutorial','humor','story','aesthetic')),
  PRIMARY KEY (owner_type, owner_id, style),
  FOREIGN KEY (owner_type, owner_id) REFERENCES style_profiles(owner_type, owner_id) ON DELETE CASCADE
);

CREATE TABLE style_messages (
  owner_type  TEXT NOT NULL,
  owner_id    TEXT NOT NULL,
  kind        TEXT NOT NULL CHECK (kind IN ('key','mustSay','neverSay')),
  position    INTEGER NOT NULL CHECK (position BETWEEN 1 AND 5),
  text        TEXT NOT NULL CHECK (length(text) BETWEEN 1 AND 120),
  PRIMARY KEY (owner_type, owner_id, kind, position),
  FOREIGN KEY (owner_type, owner_id) REFERENCES style_profiles(owner_type, owner_id) ON DELETE CASCADE
);

-- ── 3. Business insight (M3) — generated once, stored ────────────────────────
CREATE TABLE business_insights (
  business_id            TEXT PRIMARY KEY REFERENCES businesses(id) ON DELETE CASCADE,
  online_presence_score  INTEGER NOT NULL CHECK (online_presence_score BETWEEN 0 AND 100),
  own_engagement_rate    REAL CHECK (own_engagement_rate BETWEEN 0 AND 1),
  report                 TEXT NOT NULL,                                 -- the validated BusinessInsight (raw AI output)
  ai_run_id              TEXT NOT NULL REFERENCES ai_runs(id),
  created_at             TEXT NOT NULL,
  updated_at             TEXT NOT NULL
);

CREATE TABLE personas (                                                  -- searched columns for audience ↔ persona
  business_id  TEXT NOT NULL REFERENCES business_insights(business_id) ON DELETE CASCADE,
  position     INTEGER NOT NULL CHECK (position BETWEEN 1 AND 2),
  name         TEXT NOT NULL,                                          -- fictional
  age_range    TEXT NOT NULL CHECK (age_range IN ('13-17','18-24','25-34','35-44','45-54','55+')),
  city         TEXT NOT NULL,
  PRIMARY KEY (business_id, position)
);
CREATE INDEX personas_age ON personas(age_range);

-- ── 5. Campaign ideas (M1) — cached per brief × party ────────────────────────
CREATE TABLE campaign_ideas (
  brief_id               TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
  creator_id             TEXT NOT NULL,                                -- any party
  position               INTEGER NOT NULL CHECK (position BETWEEN 1 AND 3),
  type                   TEXT NOT NULL CHECK (type IN ('unboxing-review','behind-the-scenes','tutorial','giveaway','in-store-event','three-episode-series','ugc-for-ads','tiktok-trend','testimonial-day-with','local-collab-discount-code','product-shoot','brand-film','ad-clip-pack','event-filming','monthly-content')),
  concept                TEXT NOT NULL CHECK (length(concept) BETWEEN 1 AND 200),
  format                 TEXT NOT NULL CHECK (format IN ('post','story','reel-short-video','long-video','video-shoot','ugc','live-set','product-placement','jingle-license','appearance')),
  platform               TEXT NOT NULL CHECK (platform IN ('instagram','tiktok','youtube','facebook')),
  why                    TEXT NOT NULL CHECK (length(why) BETWEEN 1 AND 200),
  estimated_views        INTEGER CHECK (estimated_views >= 0),         -- formula, never the model
  estimated_engagements  INTEGER CHECK (estimated_engagements >= 0),
  estimated_cpm          REAL CHECK (estimated_cpm >= 0),
  price_lei              INTEGER NOT NULL CHECK (price_lei >= 0),
  ai_run_id              TEXT NOT NULL REFERENCES ai_runs(id),
  created_at             TEXT NOT NULL,
  updated_at             TEXT NOT NULL,
  PRIMARY KEY (brief_id, creator_id, position)
);

-- ── 6. AI ↔ AI negotiation (M4) ──────────────────────────────────────────────
CREATE TABLE creator_agent_rules (                                       -- edited only by the human owner
  creator_id    TEXT PRIMARY KEY,                                      -- any delivering party
  min_price     INTEGER NOT NULL CHECK (min_price >= 0),
  max_discount  REAL NOT NULL CHECK (max_discount BETWEEN 0 AND 0.5),
  available     INTEGER NOT NULL DEFAULT 1 CHECK (available IN (0,1)),
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

CREATE TABLE creator_refused_niches (
  creator_id  TEXT NOT NULL REFERENCES creator_agent_rules(creator_id) ON DELETE CASCADE,
  niche       TEXT NOT NULL CHECK (niche IN ('fashion','sneakers-streetwear','beauty','fitness','food-drinks','travel','tech','gaming','music','art-design','home-living','parenting','local-life')),
  PRIMARY KEY (creator_id, niche)
);

CREATE TABLE business_agent_rules (
  business_id  TEXT PRIMARY KEY,                                      -- business or event
  max_price    INTEGER NOT NULL CHECK (max_price >= 0),
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);

CREATE TABLE email_skill_custom_rules (                                  -- the base niche skills live in code
  business_id  TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  niche        TEXT NOT NULL CHECK (niche IN ('fashion','sneakers-streetwear','beauty','fitness','food-drinks','travel','tech','gaming','music','art-design','home-living','parenting','local-life')),
  position     INTEGER NOT NULL CHECK (position BETWEEN 1 AND 5),
  rule         TEXT NOT NULL CHECK (length(rule) BETWEEN 1 AND 200),
  PRIMARY KEY (business_id, niche, position)
);

CREATE TABLE negotiation_threads (
  id           TEXT PRIMARY KEY,
  brief_id     TEXT NOT NULL REFERENCES briefs(id) ON DELETE CASCADE,
  business_id  TEXT NOT NULL,                                         -- the paying side: business or event
  creator_id   TEXT NOT NULL,
  campaign_id  TEXT REFERENCES campaigns(id) ON DELETE CASCADE,
  status       TEXT NOT NULL CHECK (status IN ('running','awaiting_approval','approved','stopped')),
  offer_id     TEXT REFERENCES offers(id),
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);
CREATE INDEX negotiation_threads_brief ON negotiation_threads(brief_id, creator_id);

CREATE TABLE negotiation_messages (
  thread_id    TEXT NOT NULL REFERENCES negotiation_threads(id) ON DELETE CASCADE,
  position     INTEGER NOT NULL CHECK (position BETWEEN 1 AND 3),     -- NEGOTIATION_MAX_ROUNDS
  from_role    TEXT NOT NULL CHECK (from_role IN ('creator','business')),
  subject      TEXT NOT NULL CHECK (length(subject) BETWEEN 1 AND 60),
  body         TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 1500),
  proposal_lei INTEGER CHECK (proposal_lei >= 0),                      -- passed isProposalAllowed before insert
  intent       TEXT NOT NULL CHECK (intent IN ('offer','counter','question','agree','decline')),
  ai_run_id    TEXT NOT NULL REFERENCES ai_runs(id),
  created_at   TEXT NOT NULL,
  PRIMARY KEY (thread_id, position)
);

-- ── 8. Collaborations & KPI (M5) — KPIs computed in code (computeKpi), never stored ──
CREATE TABLE collab_metrics (
  offer_id     TEXT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  checkpoint   TEXT NOT NULL CHECK (checkpoint IN ('24h','7d','30d')),
  views        INTEGER NOT NULL CHECK (views >= 0),
  reach        INTEGER NOT NULL CHECK (reach >= 0),
  likes        INTEGER NOT NULL CHECK (likes >= 0),
  comments     INTEGER NOT NULL CHECK (comments >= 0),
  shares       INTEGER NOT NULL CHECK (shares >= 0),
  saves        INTEGER NOT NULL CHECK (saves >= 0),
  link_clicks  INTEGER NOT NULL CHECK (link_clicks >= 0),
  code_sales   INTEGER NOT NULL CHECK (code_sales >= 0),
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL,
  PRIMARY KEY (offer_id, checkpoint)
);
