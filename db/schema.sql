-- 최씨네 게임장 D1 스키마 (choi-arcade-db)
CREATE TABLE IF NOT EXISTS families (id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, pin_hash TEXT NOT NULL, salt TEXT NOT NULL, created INTEGER NOT NULL, fails INTEGER NOT NULL DEFAULT 0, lock_until INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, family_id TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_family ON sessions(family_id);
CREATE TABLE IF NOT EXISTS profiles (family_id TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (family_id, id));
