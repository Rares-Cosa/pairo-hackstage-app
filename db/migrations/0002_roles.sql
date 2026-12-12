-- Scoupl — artist and event roles (round 12). Owner: `api`. CHECK lists tested against contract/ (src/api/schema.test.ts).

-- ── Artists: DJ, band, solo musician ─────────────────────────────────────────
CREATE TABLE artists (
  id                TEXT PRIMARY KEY,
  user_id           TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  display_name      TEXT NOT NULL CHECK (length(display_name) BETWEEN 1 AND 60),
  kind              TEXT NOT NULL CHECK (kind IN ('dj','band','solo')),
  city              TEXT NOT NULL,
  country           TEXT NOT NULL CHECK (length(country) = 2),
  travel_radius_km  INTEGER NOT NULL CHECK (travel_radius_km BETWEEN 0 AND 2000),
  bio               TEXT NOT NULL DEFAULT '' CHECK (length(bio) <= 280),
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL
);
CREATE INDEX artists_city ON artists(country, city);

CREATE TABLE artist_genres (
  artist_id  TEXT NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  genre      TEXT NOT NULL CHECK (genre IN ('house','techno','pop','rock','hip-hop','folk','jazz','electronic','other')),
  position   INTEGER NOT NULL CHECK (position BETWEEN 1 AND 3),
  PRIMARY KEY (artist_id, genre)
);

CREATE TABLE artist_prices (
  artist_id    TEXT NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  deliverable  TEXT NOT NULL CHECK (deliverable IN ('post','story','reel-short-video','long-video','video-shoot','ugc','live-set','product-placement','jingle-license','appearance')),
  price_from   INTEGER NOT NULL CHECK (price_from >= 0),
  PRIMARY KEY (artist_id, deliverable)
);

CREATE TABLE artist_booked_dates (
  artist_id  TEXT NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  day        TEXT NOT NULL,                                            -- YYYY-MM-DD
  PRIMARY KEY (artist_id, day)
);

CREATE TABLE artist_platforms (
  artist_id  TEXT NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  platform   TEXT NOT NULL CHECK (platform IN ('instagram','tiktok','youtube','facebook')),
  followers  INTEGER NOT NULL CHECK (followers >= 0),
  PRIMARY KEY (artist_id, platform)
);

CREATE TABLE artist_samples (
  artist_id  TEXT NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  position   INTEGER NOT NULL CHECK (position BETWEEN 1 AND 3),
  url        TEXT NOT NULL,                                            -- fictional in the demo
  PRIMARY KEY (artist_id, position)
);

-- ── Events: club, festival, launch (buy artists/creators, sell sponsorship) ─
CREATE TABLE events (
  id                 TEXT PRIMARY KEY,
  user_id            TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  name               TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  kind               TEXT NOT NULL CHECK (kind IN ('club','festival','launch')),
  day                TEXT NOT NULL,                                    -- YYYY-MM-DD
  city               TEXT NOT NULL,
  country            TEXT NOT NULL CHECK (length(country) = 2),
  expected_audience  INTEGER NOT NULL CHECK (expected_audience > 0),
  bio                TEXT NOT NULL DEFAULT '' CHECK (length(bio) <= 280),
  created_at         TEXT NOT NULL,
  updated_at         TEXT NOT NULL
);
CREATE INDEX events_city ON events(country, city);

CREATE TABLE event_niches (
  event_id  TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  niche     TEXT NOT NULL CHECK (niche IN ('fashion','sneakers-streetwear','beauty','fitness','food-drinks','travel','tech','gaming','music','art-design','home-living','parenting','local-life')),
  position  INTEGER NOT NULL CHECK (position BETWEEN 1 AND 3),
  PRIMARY KEY (event_id, niche)
);

CREATE TABLE event_seeking (
  event_id  TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  role      TEXT NOT NULL CHECK (role IN ('creator','artist','videographer')),
  PRIMARY KEY (event_id, role)
);

CREATE TABLE sponsor_packages (
  event_id   TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  position   INTEGER NOT NULL CHECK (position BETWEEN 1 AND 3),
  name       TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
  price_lei  INTEGER NOT NULL CHECK (price_lei >= 1),
  PRIMARY KEY (event_id, position)
);

CREATE TABLE sponsor_package_items (
  event_id          TEXT NOT NULL,
  package_position  INTEGER NOT NULL,
  position          INTEGER NOT NULL CHECK (position BETWEEN 1 AND 5),
  text              TEXT NOT NULL CHECK (length(text) BETWEEN 1 AND 120),
  PRIMARY KEY (event_id, package_position, position),
  FOREIGN KEY (event_id, package_position) REFERENCES sponsor_packages(event_id, position) ON DELETE CASCADE
);
