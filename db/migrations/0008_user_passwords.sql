-- Accounts with a password (Rareș, 12.12.2026). Numbered 0008 because the `rafa` branch already holds 0007.
-- password_hash: "scrypt$<N>$<salt>$<hash>" (src/api/accounts/password.ts). NULL = seeded demo account,
-- which can only be opened from the demo buttons (passwordless, demo email domain only).
ALTER TABLE users ADD COLUMN password_hash TEXT;
