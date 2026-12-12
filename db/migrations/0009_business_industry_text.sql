-- The industry in the business's own words (onboarding, "Ce vinde firma ta?"), when no listed niche fits exactly.
-- Display only: the listed `industry` stays required and drives matching.
ALTER TABLE businesses ADD COLUMN industry_text TEXT NOT NULL DEFAULT '' CHECK (length(industry_text) <= 80);
