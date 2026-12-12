-- Scoupl — the business's typical customer (onboarding) and the base niche email skills (M4). Owner: `api`.

ALTER TABLE businesses ADD COLUMN customer_age_range TEXT CHECK (customer_age_range IN ('13-17','18-24','25-34','35-44','45-54','55+'));
ALTER TABLE businesses ADD COLUMN customer_women_share REAL CHECK (customer_women_share BETWEEN 0 AND 1);

CREATE TABLE email_skill_rules (                                         -- the editable base skill per niche (M4)
  niche     TEXT NOT NULL CHECK (niche IN ('fashion','sneakers-streetwear','beauty','fitness','food-drinks','travel','tech','gaming','music','art-design','home-living','parenting','local-life')),
  kind      TEXT NOT NULL CHECK (kind IN ('rule','example')),
  position  INTEGER NOT NULL CHECK (position >= 1),
  text      TEXT NOT NULL CHECK (length(text) BETWEEN 1 AND 1000),
  PRIMARY KEY (niche, kind, position)
);
