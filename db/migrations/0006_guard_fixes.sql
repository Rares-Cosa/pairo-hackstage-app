-- Scoupl — database guard fixes (12.12). Owner: `api`. Applied migrations are never edited; changes go here.

-- Plan B (round 17): who answered an AI call. `outcome` stays (ok = live AI, fallback = recorded or rule).
ALTER TABLE ai_runs ADD COLUMN input_hash TEXT;                         -- sha256 of the prompt: the recording key
ALTER TABLE ai_runs ADD COLUMN source TEXT CHECK (source IN ('ai','recorded','rule'));

-- Double clicks: one live offer per brief × party × deliverable; one brief per identical text per owner.
CREATE UNIQUE INDEX offers_one_live ON offers(brief_id, creator_id, deliverable) WHERE status NOT IN ('declined','withdrawn');
CREATE UNIQUE INDEX briefs_no_duplicate ON briefs(business_id, idea);

-- Indexes on foreign keys not already covered by a primary key or unique prefix.
CREATE INDEX offers_brief ON offers(brief_id);
CREATE INDEX campaigns_brief ON campaigns(brief_id);
CREATE INDEX applications_creator ON applications(creator_id);
CREATE INDEX reviews_from ON reviews(from_user_id);
CREATE INDEX negotiation_threads_offer ON negotiation_threads(offer_id);
CREATE INDEX negotiation_threads_campaign ON negotiation_threads(campaign_id);
CREATE INDEX pitches_ai_run ON pitches(ai_run_id);
CREATE INDEX campaign_ideas_ai_run ON campaign_ideas(ai_run_id);
CREATE INDEX business_insights_ai_run ON business_insights(ai_run_id);
CREATE INDEX negotiation_messages_ai_run ON negotiation_messages(ai_run_id);
