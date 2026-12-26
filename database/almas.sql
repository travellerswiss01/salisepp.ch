CREATE TABLE av_config (
 id INTEGER PRIMARY KEY CHECK(id=1),
 start TEXT NOT NULL DEFAULT '',
 paused INTEGER NOT NULL DEFAULT 0 CHECK(paused IN (0,1)),
 baseline TEXT NOT NULL DEFAULT '{}'
);
--> statement-breakpoint
CREATE TABLE av_events (
 id TEXT PRIMARY KEY, day TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('visit','view','click')),
 tour TEXT NOT NULL, source TEXT NOT NULL, campaign TEXT NOT NULL,
 ref TEXT UNIQUE, people INTEGER CHECK (people BETWEEN 1 AND 30),
 date TEXT, pickup TEXT, status TEXT CHECK(status IN ('click','received','reserved','paid','cancelled')),
 cents INTEGER NOT NULL DEFAULT 0 CHECK(cents>=0), version INTEGER NOT NULL DEFAULT 1,
 CHECK((kind='click' AND ref IS NOT NULL AND status IS NOT NULL AND people IS NOT NULL) OR
       (kind!='click' AND ref IS NULL AND status IS NULL AND people IS NULL)),
 CHECK((status='paid' AND cents>0) OR (status IS NOT 'paid' AND cents=0))
);
--> statement-breakpoint
CREATE INDEX av_calendar ON av_events(day,kind,tour,source,campaign);
--> statement-breakpoint
CREATE TABLE av_changes (
 ref TEXT NOT NULL, version INTEGER NOT NULL, day TEXT NOT NULL, status TEXT NOT NULL,
 cents INTEGER NOT NULL, people INTEGER NOT NULL, PRIMARY KEY(ref,version)
);
