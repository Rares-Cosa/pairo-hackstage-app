-- Scoupl — rounds 13–16: campaign replacements and in-app notifications. Owner: `api`.

CREATE TABLE campaign_replacements (                                     -- a party declined; AI proposes the next match
  campaign_id   TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  declined_id   TEXT NOT NULL,
  suggested_id  TEXT NOT NULL,
  amount_lei    INTEGER NOT NULL CHECK (amount_lei >= 0),               -- the same amount as the declined allocation
  approved      INTEGER NOT NULL DEFAULT 0 CHECK (approved IN (0,1)),
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  PRIMARY KEY (campaign_id, declined_id)
);

CREATE TABLE notifications (                                             -- the bell; nothing leaves the app
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind        TEXT NOT NULL CHECK (kind IN ('offer_received','offer_status','negotiation_ready','replacement_suggested','application_received','review_received')),
  text        TEXT NOT NULL CHECK (length(text) BETWEEN 1 AND 160),
  link        TEXT NOT NULL CHECK (link GLOB '/[^/]*'),                  -- in-app path only
  read        INTEGER NOT NULL DEFAULT 0 CHECK (read IN (0,1)),
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX notifications_user ON notifications(user_id, read, created_at);
