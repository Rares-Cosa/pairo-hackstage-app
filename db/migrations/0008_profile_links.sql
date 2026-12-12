-- Collably — profile links and tick answers (the team, 12.12; contract/profile.ts). Owner: `api`.
-- Links are stored and shown, never fetched by the server.

ALTER TABLE businesses ADD COLUMN bio TEXT NOT NULL DEFAULT '' CHECK (length(bio) <= 120);
ALTER TABLE businesses ADD COLUMN success_metric TEXT CHECK (success_metric IN ('code-sales','link-clicks','views','new-followers','content-for-ads','visits'));

CREATE TABLE business_offerings (                                        -- "Cum vindeți?" (max 3, enforced by the contract)
  business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  offering    TEXT NOT NULL CHECK (offering IN ('physical-store','online-shop','services','venue','events','app')),
  PRIMARY KEY (business_id, offering)
);

CREATE TABLE business_socials (                                          -- the business's own social profiles (handles)
  business_id TEXT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  platform    TEXT NOT NULL CHECK (platform IN ('instagram','tiktok','youtube','facebook')),
  handle      TEXT NOT NULL CHECK (length(handle) BETWEEN 2 AND 50),
  PRIMARY KEY (business_id, platform)
);

ALTER TABLE platform_presences ADD COLUMN handle TEXT CHECK (handle IS NULL OR length(handle) BETWEEN 2 AND 50);
ALTER TABLE creators ADD COLUMN website TEXT CHECK (website IS NULL OR (website LIKE 'https://%' AND length(website) <= 200));

CREATE TABLE creator_collab_terms (                                      -- "Cum lucrezi?" ticks
  creator_id TEXT NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  term       TEXT NOT NULL CHECK (term IN ('usage-rights-ads','product-instead-of-fee','long-term','on-site-filming','delivery-72h')),
  PRIMARY KEY (creator_id, term)
);
