-- Scoupl — Plan B: which kind of saved answer was served (the team, 12.12). Owner: `api`.
-- 'api' = a real Claude API output saved by AI_RECORD=1; 'claude-prepared' = written beforehand by Claude (Claude Code)
-- following the same prompt, until the key arrives. Never presented as generated live.
ALTER TABLE ai_runs ADD COLUMN recording_kind TEXT CHECK (recording_kind IN ('api','claude-prepared'));
