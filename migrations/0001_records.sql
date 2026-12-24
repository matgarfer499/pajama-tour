-- Everything the learner owns, one row per thing. The contract (src/contract/records.ts) checks
-- `body`, so a new kind of data needs no migration.
CREATE TABLE records (
	kind TEXT NOT NULL,
	id TEXT NOT NULL,
	-- UTC, ISO 8601 with milliseconds, so text order is time order. Decides which write stays.
	at TEXT NOT NULL,
	-- Assigned here on every write and never reused: "what is new since rev N?"
	rev INTEGER NOT NULL,
	-- JSON; NULL once deleted, so the content goes and the other device learns of it.
	body TEXT,
	PRIMARY KEY (kind, id)
) WITHOUT ROWID;

CREATE UNIQUE INDEX records_rev ON records (rev);
